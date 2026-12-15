import * as React from "react";
import { createContext, useContext } from "react";

import type { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";
import { useNotifications } from "@/features/notification/presentation/hooks/use-notifications";

export interface NotificationControllerContextType {
  notifications: NotificationEntity[];
  unreadCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  markNotificationAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

const NotificationControllerContext =
  React.createContext<NotificationControllerContextType | null>(null);

/**
 * Inbox state for the signed-in user.
 *
 * The user id comes from the session in the data layer, so this provider needs
 * no id prop and cannot be pointed at another user.
 */
export const NotificationControllerProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    markNotificationAsRead,
    markAllAsRead,
    loadMore,
    refresh,
  } = useNotifications();

  const value: NotificationControllerContextType = {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    markNotificationAsRead,
    markAllAsRead,
    loadMore,
    refresh,
  };

  return React.createElement(
    NotificationControllerContext.Provider,
    { value },
    children,
  );
};

export const useNotificationController = () => {
  const context = useContext(NotificationControllerContext);

  if (context === null) {
    throw new Error(
      "useNotificationController must be used within a NotificationControllerProvider",
    );
  }

  return context;
};
