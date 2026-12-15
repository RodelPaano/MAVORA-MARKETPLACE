import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import type { NotificationEntity } from "@/features/notification/domain/entities/notification.entity";
import { useNotifications } from "@/features/notification/presentation/hooks/use-notifications";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";

function formatWhen(value: Date) {
  if (!value || Number.isNaN(value.getTime())) return "";
  return value.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function iconFor(notification: NotificationEntity) {
  if (notification.type.startsWith("order_payment")) return "card-outline";
  if (notification.type.startsWith("order_")) return "receipt-outline";
  if (notification.type.startsWith("subscription_")) return "repeat-outline";
  if (notification.type.startsWith("application_")) return "person-add-outline";
  if (notification.type.startsWith("business_")) return "storefront-outline";
  if (notification.type === "low_stock") return "cube-outline";
  return "notifications-outline";
}

export default function NotificationsScreen() {
  const router = useRouter();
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
  const { clearNotifications } = useUnreadBadges();
  const autoReadRef = useRef(false);

  // Opening the inbox counts as reading it: the navbar badge goes away and
  // stays away after the user moves to another screen.
  useEffect(() => {
    if (autoReadRef.current || isLoading || unreadCount === 0) return;
    autoReadRef.current = true;
    void markAllAsRead().then(() => clearNotifications());
  }, [clearNotifications, isLoading, markAllAsRead, unreadCount]);

  const openNotification = async (notification: NotificationEntity) => {
    if (!notification.isRead) {
      await markNotificationAsRead(notification.id);
    }
    if (notification.entityType === "order" && notification.entityId) {
      router.push(`/seller-order/${notification.entityId}`);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void refresh()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/seller-dashboard");
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>STAY UPDATED</Text>
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.intro}>
          {unreadCount > 0
            ? `You have ${unreadCount} unread ${unreadCount === 1 ? "update" : "updates"}.`
            : "Order updates and account notices appear here."}
        </Text>

        {unreadCount > 0 ? (
          <Pressable onPress={() => void markAllAsRead()} style={styles.markAllButton}>
            <Ionicons name="checkmark-done-outline" size={16} color={MavoraColors.secondary} />
            <Text style={styles.markAllText}>Mark all as read</Text>
          </Pressable>
        ) : null}

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void refresh()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && notifications.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading your notifications…</Text>
          </View>
        ) : notifications.length === 0 && !error ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="notifications-outline" size={32} color={MavoraColors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyCopy}>
              When a seller updates your order, you will see it here.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {notifications.map((notification) => (
              <Pressable
                key={notification.id}
                onPress={() => void openNotification(notification)}
                style={[styles.card, !notification.isRead && styles.cardUnread]}>
                <View style={styles.row}>
                  <View style={[styles.iconBadge, !notification.isRead && styles.iconBadgeUnread]}>
                    <Ionicons
                      name={iconFor(notification)}
                      size={17}
                      color={!notification.isRead ? "#FFFFFF" : MavoraColors.secondary}
                    />
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.cardTitle}>{notification.title}</Text>
                    <Text style={styles.cardBody}>{notification.body}</Text>
                    <Text style={styles.cardTime}>{formatWhen(notification.createdAt)}</Text>
                  </View>
                  {!notification.isRead ? <View style={styles.unreadDot} /> : null}
                </View>
              </Pressable>
            ))}

            {hasMore ? (
              <Pressable
                disabled={isLoadingMore}
                onPress={() => void loadMore()}
                style={styles.loadMoreButton}>
                {isLoadingMore ? (
                  <ActivityIndicator size="small" color={MavoraColors.secondary} />
                ) : (
                  <Text style={styles.loadMoreText}>Load older notifications</Text>
                )}
              </Pressable>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 16,
  },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  intro: {
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  markAllButton: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    alignSelf: "flex-start",
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  markAllText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  list: { gap: 10, marginTop: 14 },
  card: {
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  cardUnread: { borderColor: "#CDE6DA", backgroundColor: "#F7FBF8" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E7F4EA",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeUnread: { backgroundColor: MavoraColors.secondary },
  copy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  cardBody: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  cardTime: { marginTop: 5, color: "#9A938C", fontSize: 10 },
  unreadDot: {
    width: 8,
    height: 8,
    marginTop: 5,
    borderRadius: 4,
    backgroundColor: MavoraColors.primary,
  },
  loadMoreButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  loadMoreText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  loading: { minHeight: 220, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { color: MavoraColors.textSecondary, fontSize: 13 },
  emptyState: {
    minHeight: 260,
    marginTop: 14,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FCE9E0",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 14,
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyCopy: {
    maxWidth: 290,
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: { flex: 1, color: "#8B3029", fontSize: 12 },
  retryButton: { padding: 4 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
