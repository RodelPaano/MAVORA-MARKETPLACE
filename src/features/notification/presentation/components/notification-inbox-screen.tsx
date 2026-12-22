import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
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

export type NotificationInboxVariant = "customer" | "seller" | "admin";

type Props = {
  variant: NotificationInboxVariant;
  backFallback: Href;
  eyebrow?: string;
  introWhenEmpty?: string;
  emptyTitle?: string;
  emptyCopy?: string;
  resolveTarget?: (notification: NotificationEntity) => Href | null;
};

function formatWhen(value: Date) {
  if (!value || Number.isNaN(value.getTime())) return "";
  return value.toLocaleString("en-PH", {
    year: "numeric",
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
  if (notification.type.startsWith("payment_")) return "card-outline";
  if (notification.type.startsWith("application_")) return "person-add-outline";
  if (notification.type.startsWith("business_")) return "storefront-outline";
  if (notification.type === "low_stock") return "cube-outline";
  return "notifications-outline";
}

function typeLabel(type: string) {
  return type
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function NotificationInboxScreen({
  variant,
  backFallback,
  eyebrow = "STAY UPDATED",
  introWhenEmpty = "Order updates and account notices appear here.",
  emptyTitle = "Nothing here yet",
  emptyCopy = "New updates and account notices will appear here.",
  resolveTarget,
}: Props) {
  const router = useRouter();
  const accent = variant === "admin" ? MavoraColors.admin : MavoraColors.secondary;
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
  const [selected, setSelected] = useState<NotificationEntity | null>(null);

  // Opening the inbox marks all notifications as read and clears the badge.
  useEffect(() => {
    if (autoReadRef.current || isLoading || unreadCount === 0) return;
    autoReadRef.current = true;
    void markAllAsRead().then(() => clearNotifications());
  }, [clearNotifications, isLoading, markAllAsRead, unreadCount]);

  const openNotification = async (notification: NotificationEntity) => {
    if (!notification.isRead) {
      await markNotificationAsRead(notification.id);
    }
    clearNotifications();
    setSelected({ ...notification, isRead: true });
  };

  const targetHref = selected && resolveTarget ? resolveTarget(selected) : null;

  const openTarget = () => {
    if (!selected) return;
    const href = targetHref ?? null;
    setSelected(null);
    if (href) router.push(href);
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void refresh()}
            tintColor={accent}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace(backFallback);
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={[styles.eyebrow, { color: accent }]}>{eyebrow}</Text>
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.intro}>
          {unreadCount > 0
            ? `You have ${unreadCount} unread ${unreadCount === 1 ? "update" : "updates"}.`
            : introWhenEmpty}
        </Text>

        {unreadCount > 0 ? (
          <Pressable onPress={() => void markAllAsRead()} style={styles.markAllButton}>
            <Ionicons name="checkmark-done-outline" size={16} color={accent} />
            <Text style={[styles.markAllText, { color: accent }]}>Mark all as read</Text>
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
            <ActivityIndicator size="large" color={accent} />
            <Text style={styles.loadingText}>Loading your notifications…</Text>
          </View>
        ) : notifications.length === 0 && !error ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="notifications-outline" size={32} color={accent} />
            </View>
            <Text style={styles.emptyTitle}>{emptyTitle}</Text>
            <Text style={styles.emptyCopy}>{emptyCopy}</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {notifications.map((notification) => (
              <Pressable
                key={notification.id}
                onPress={() => void openNotification(notification)}
                style={[styles.card, !notification.isRead && styles.cardUnread]}>
                <View style={styles.row}>
                  <View
                    style={[
                      styles.iconBadge,
                      !notification.isRead && { backgroundColor: accent },
                    ]}>
                    <Ionicons
                      name={iconFor(notification)}
                      size={17}
                      color={!notification.isRead ? "#FFFFFF" : accent}
                    />
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.cardTitle}>{notification.title}</Text>
                    <Text style={styles.cardBody} numberOfLines={3}>
                      {notification.body}
                    </Text>
                    <Text style={styles.cardTime}>{formatWhen(notification.createdAt)}</Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={MavoraColors.textSecondary}
                    style={styles.chevron}
                  />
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
                  <ActivityIndicator size="small" color={accent} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: accent }]}>
                    Load older notifications
                  </Text>
                )}
              </Pressable>
            ) : null}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          {selected ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={[styles.modalIcon, { backgroundColor: accent }]}>
                  <Ionicons name={iconFor(selected)} size={19} color="#FFFFFF" />
                </View>
                <View style={styles.modalHeaderCopy}>
                  <Text style={[styles.modalType, { color: accent }]}>
                    {typeLabel(selected.type).toUpperCase()}
                  </Text>
                  <Text style={styles.modalTitle}>{selected.title}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close notification details"
                  onPress={() => setSelected(null)}
                  style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                showsVerticalScrollIndicator={false}>
                <Text style={styles.modalBodyText}>{selected.body}</Text>
                <View style={styles.modalMetaRow}>
                  <Ionicons name="time-outline" size={14} color={MavoraColors.textSecondary} />
                  <Text style={styles.modalMetaText}>{formatWhen(selected.createdAt)}</Text>
                </View>
                {selected.entityType ? (
                  <View style={styles.modalMetaRow}>
                    <Ionicons
                      name="link-outline"
                      size={14}
                      color={MavoraColors.textSecondary}
                    />
                    <Text style={styles.modalMetaText}>
                      Related to: {typeLabel(selected.entityType)}
                    </Text>
                  </View>
                ) : null}

                {targetHref ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={openTarget}
                    style={[styles.modalPrimary, { backgroundColor: accent }]}>
                    <Text style={styles.modalPrimaryText}>Open related details</Text>
                    <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setSelected(null)}
                  style={styles.modalSecondary}>
                  <Text style={styles.modalSecondaryText}>Close</Text>
                </Pressable>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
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
  eyebrow: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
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
  markAllText: { fontSize: 12, fontWeight: "700" },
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
  copy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  cardBody: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  cardTime: { marginTop: 5, color: "#9A938C", fontSize: 10 },
  chevron: { marginTop: 9 },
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
  loadMoreText: { fontSize: 12, fontWeight: "700" },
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
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "86%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  modalIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  modalHeaderCopy: { flex: 1, minWidth: 0, gap: 2 },
  modalType: { fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  modalTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  modalClose: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F1F3F8",
  },
  modalBody: { padding: 18, paddingBottom: 20 },
  modalBodyText: {
    color: MavoraColors.textPrimary,
    fontSize: 13.5,
    lineHeight: 21,
  },
  modalMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  modalMetaText: { color: MavoraColors.textSecondary, fontSize: 11 },
  modalPrimary: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 18,
    borderRadius: 12,
  },
  modalPrimaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  modalSecondary: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  modalSecondaryText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
});
