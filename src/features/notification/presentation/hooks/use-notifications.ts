import { useCallback, useEffect, useRef, useState } from "react";

import {
  getNotificationsUseCase,
  getUnreadCountUseCase,
  markAllReadUseCase,
  markNotificationReadUseCase,
} from "@/core/di/notification.container";
import { AppError } from "@/core/errors/app-error";
import { realtimeOrderNotificationService } from "@/core/services/realtime-order-notification-service";
import { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";
import { NotificationCursor } from "@/features/notification/domain/inputs/notifications.inputs";

const PAGE_SIZE = 20;

export type NotificationState = {
  notifications: NotificationEntity[];
  unreadCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
};

function toUserMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  return "Something went wrong. Please try again.";
}

function nextCursorFrom(
  notifications: NotificationEntity[],
): NotificationCursor | null {
  const last = notifications[notifications.length - 1];

  if (!last) return null;

  return {
    createdAt: last.createdAt.toISOString(),
    id: last.id,
  };
}

/**
 * Notification inbox state.
 *
 * The signed-in user comes from the session, so the hook takes no user id.
 */
export function useNotifications() {
  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0,
    isLoading: true,
    isLoadingMore: false,
    hasMore: false,
    error: null,
  });

  // Guards against a late response overwriting a newer refresh.
  const requestIdRef = useRef(0);

  const load = useCallback(async (appended: NotificationEntity[] = []) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setState((prev) => ({
      ...prev,
      isLoading: appended.length === 0,
      isLoadingMore: appended.length > 0,
      error: null,
    }));

    try {
      const page = await getNotificationsUseCase.execute({
        limit: PAGE_SIZE,
        before: nextCursorFrom(appended),
      });

      const unreadCount = await getUnreadCountUseCase.execute();

      if (requestIdRef.current !== requestId) return;

      const notifications = [...appended, ...page];

      setState({
        notifications,
        unreadCount,
        isLoading: false,
        isLoadingMore: false,
        hasMore: page.length === PAGE_SIZE,
        error: null,
      });
    } catch (error) {
      if (requestIdRef.current !== requestId) return;

      setState((prev) => ({
        ...prev,
        isLoading: false,
        isLoadingMore: false,
        error: toUserMessage(error),
      }));
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (state.isLoading || state.isLoadingMore || !state.hasMore) return;

    await load(state.notifications);
  }, [load, state.hasMore, state.isLoading, state.isLoadingMore, state.notifications]);

  const markNotificationAsRead = useCallback(
    async (notificationId: string) => {
      try {
        await markNotificationReadUseCase.execute({ notificationId });

        setState((prev) => ({
          ...prev,
          notifications: prev.notifications.map((item) =>
            item.id === notificationId ? { ...item, isRead: true } : item,
          ),
          unreadCount: Math.max(0, prev.unreadCount - 1),
        }));
      } catch (error) {
        setState((prev) => ({ ...prev, error: toUserMessage(error) }));
      }
    },
    [],
  );

  const markAllAsRead = useCallback(async () => {
    try {
      await markAllReadUseCase.execute();

      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) => ({
          ...item,
          isRead: true,
        })),
        unreadCount: 0,
      }));
    } catch (error) {
      setState((prev) => ({ ...prev, error: toUserMessage(error) }));
    }
  }, []);

  // Initial load.
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  // Refresh when a realtime notification arrives for this user.
  useEffect(() => {
    const unsubscribe = realtimeOrderNotificationService.onNewNotification(() => {
      void load();
    });

    return () => {
      unsubscribe();
    };
  }, [load]);

  return {
    ...state,
    markNotificationAsRead,
    markAllAsRead,
    loadMore,
    refresh,
  };
}
