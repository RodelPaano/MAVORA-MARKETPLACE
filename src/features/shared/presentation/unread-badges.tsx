import { usePathname } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { AppState } from "react-native";

import { getUnreadCountUseCase } from "@/core/di/notification.container";
import { realtimeOrderNotificationService } from "@/core/services/realtime-order-notification-service";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { fetchCustomerConversations } from "@/features/messaging/presentation/controllers/messages.controller";

type UnreadBadgesValue = {
  /** Unread customer messages across all conversations. */
  messages: number;
  /** Unread notifications for the signed-in user. */
  notifications: number;
  refreshMessages(): Promise<void>;
  refreshNotifications(): Promise<void>;
  /** Clear the message badge at once, before the next database read. */
  clearMessages(): void;
  /** Clear the notification badge at once, before the next database read. */
  clearNotifications(): void;
};

const UnreadBadgesContext = createContext<UnreadBadgesValue | null>(null);

/**
 * One shared source for the navbar badges.
 *
 * Every screen reads the same numbers, so a badge that is cleared on one
 * screen stays cleared on the next screen. Late responses cannot put an old
 * count back, because each clear bumps a request id.
 */
export function UnreadBadgesProvider({ children }: PropsWithChildren) {
  const { user } = useAuth();
  const pathname = usePathname();
  const userId = user?.id ?? null;

  const [messages, setMessages] = useState(0);
  const [notifications, setNotifications] = useState(0);

  const messageRequest = useRef(0);
  const notificationRequest = useRef(0);

  const refreshMessages = useCallback(async () => {
    const requestId = ++messageRequest.current;

    if (!userId) {
      setMessages(0);
      return;
    }

    try {
      const conversations = await fetchCustomerConversations(userId);
      if (messageRequest.current !== requestId) return;
      setMessages(
        conversations.reduce(
          (sum, conversation) => sum + conversation.unreadCount,
          0,
        ),
      );
    } catch {
      // Keep the last known count when the network is down.
    }
  }, [userId]);

  const refreshNotifications = useCallback(async () => {
    const requestId = ++notificationRequest.current;

    if (!userId) {
      setNotifications(0);
      return;
    }

    try {
      const count = await getUnreadCountUseCase.execute();
      if (notificationRequest.current !== requestId) return;
      setNotifications(Number(count) || 0);
    } catch {
      // Keep the last known count when the network is down.
    }
  }, [userId]);

  const clearMessages = useCallback(() => {
    messageRequest.current += 1;
    setMessages(0);
  }, []);

  const clearNotifications = useCallback(() => {
    notificationRequest.current += 1;
    setNotifications(0);
  }, []);

  // Load on sign-in and reload after every route change.
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      void refreshMessages();
      void refreshNotifications();
    });
    return () => {
      active = false;
    };
  }, [pathname, refreshMessages, refreshNotifications]);

  // Reload when the app comes back to the foreground.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void refreshMessages();
        void refreshNotifications();
      }
    });

    return () => subscription.remove();
  }, [refreshMessages, refreshNotifications]);

  // A new notification arrives in real time.
  useEffect(() => {
    const unsubscribe = realtimeOrderNotificationService.onNewNotification(() => {
      void refreshNotifications();
    });

    return () => unsubscribe();
  }, [refreshNotifications]);

  const value = useMemo(
    () => ({
      messages,
      notifications,
      refreshMessages,
      refreshNotifications,
      clearMessages,
      clearNotifications,
    }),
    [
      clearMessages,
      clearNotifications,
      messages,
      notifications,
      refreshMessages,
      refreshNotifications,
    ],
  );

  return (
    <UnreadBadgesContext.Provider value={value}>
      {children}
    </UnreadBadgesContext.Provider>
  );
}

export function useUnreadBadges() {
  const context = useContext(UnreadBadgesContext);

  if (!context) {
    throw new Error("useUnreadBadges must be used inside UnreadBadgesProvider");
  }

  return context;
}
