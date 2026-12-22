import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraMascot } from "@/components/brand/mavora-mascot";
import { MavoraColors } from "@/constants/theme";
import {
  orderPaymentStatusLabel,
  orderStatusLabel,
} from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import type { CustomerOrder } from "@/features/orders/presentation/controllers/customer-orders.controller";
import { useCustomerOrders } from "@/features/orders/presentation/use-customer-orders";

type OrderTab = "active" | "history";

const activeStatuses = new Set([
  "pending",
  "confirmed",
  "preparing",
  "ready_for_pickup",
  "out_for_delivery",
]);

/** Orders older than this move out of the main list into past weeks and months. */
const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

function formatOrderDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function statusStyle(status: string) {
  switch (status) {
    case "completed":
    case "delivered":
    case "picked_up":
      return styles.statusComplete;
    case "cancelled":
      return styles.statusCancelled;
    case "preparing":
    case "ready_for_pickup":
    case "out_for_delivery":
      return styles.statusPreparing;
    default:
      return styles.statusPending;
  }
}

function paymentMethodLabel(method: string, provider?: string | null) {
  switch (method) {
    case "cod":
      return "Cash on delivery";
    case "cop":
      return "Cash on pickup";
    case "gcash":
      return "GCash";
    case "ewallet":
      return provider ? `${provider} e-wallet` : "E-wallet";
    default:
      return method.toUpperCase();
  }
}

function OrderCard({
  order,
  isMutating,
  confirming,
  onRequestCancel,
  onKeepOrder,
  onConfirmCancel,
}: {
  order: CustomerOrder;
  isMutating: boolean;
  confirming: boolean;
  onRequestCancel: () => void;
  onKeepOrder: () => void;
  onConfirmCancel: () => void;
}) {
  const orderNumber = String(order.order_number || order.id.slice(0, 8)).padStart(4, "0");
  const visibleItems = order.order_items.slice(0, 3);

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderTopRow}>
        <View style={styles.orderHeading}>
          <View style={styles.mascotBadge}>
            <MavoraMascot size={30} />
          </View>
          <View style={styles.orderHeadingCopy}>
            <Text style={styles.orderNumber}>Order #{orderNumber}</Text>
            <Text style={styles.orderDate}>{formatOrderDate(order.created_at)}</Text>
          </View>
        </View>
        <View style={[styles.statusPill, statusStyle(order.status)]}>
          <Text style={styles.statusText}>{orderStatusLabel(order.status)}</Text>
        </View>
      </View>

      <View style={styles.storeRow}>
        <Ionicons name="storefront-outline" size={16} color={MavoraColors.secondary} />
        <Text numberOfLines={1} style={styles.storeName}>
          {order.businesses?.business_name ?? "Local store"}
        </Text>
        <Text numberOfLines={1} style={styles.branchName}>
          {order.branches?.branch_name ?? ""}
        </Text>
      </View>

      <View style={styles.itemsList}>
        {visibleItems.map((item) => (
          <View key={item.id} style={styles.orderItemRow}>
            <Text numberOfLines={1} style={styles.orderItemName}>
              <Text style={styles.orderItemQuantity}>{item.quantity} × </Text>
              {item.product_name}
            </Text>
            <Text style={styles.orderItemPrice}>
              {formatPrice(Number(item.unit_price) * item.quantity)}
            </Text>
          </View>
        ))}
        {order.order_items.length > visibleItems.length ? (
          <Text style={styles.moreItems}>
            +{order.order_items.length - visibleItems.length} more items
          </Text>
        ) : null}
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Ionicons
            name={order.fulfillment_type === "pickup" ? "walk-outline" : "bicycle-outline"}
            size={15}
            color={MavoraColors.textSecondary}
          />
          <Text style={styles.detailText}>
            {order.fulfillment_type === "pickup" ? "Pickup" : "Delivery"}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="card-outline" size={15} color={MavoraColors.textSecondary} />
          <Text style={styles.detailText}>
            {paymentMethodLabel(
              order.payment_method,
              order.order_payments?.[0]?.payment_provider,
            )}
          </Text>
        </View>
      </View>

      <View style={styles.paymentRow}>
        <Text style={styles.paymentLabel}>Payment</Text>
        <Text
          style={[
            styles.paymentValue,
            order.payment_status === "paid" && styles.paymentPaid,
            order.payment_status === "rejected" && styles.paymentRejected,
          ]}>
          {orderPaymentStatusLabel(order.payment_status)}
        </Text>
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Order total</Text>
        <Text style={styles.totalValue}>{formatPrice(order.total)}</Text>
      </View>

      <Link href={`/order/${order.id}`} asChild>
        <Pressable style={styles.trackLink}>
          <Text style={styles.trackLinkText}>View order and progress</Text>
          <Ionicons name="chevron-forward" size={14} color={MavoraColors.secondary} />
        </Pressable>
      </Link>

      {order.status === "pending" ? (
        confirming ? (
          <View style={styles.confirmBox}>
            <Text style={styles.confirmText}>Cancel this pending order?</Text>
            <View style={styles.confirmActions}>
              <Pressable
                disabled={isMutating}
                onPress={onKeepOrder}
                style={styles.keepButton}>
                <Text style={styles.keepButtonText}>Keep order</Text>
              </Pressable>
              <Pressable
                disabled={isMutating}
                onPress={onConfirmCancel}
                style={styles.cancelConfirmButton}>
                <Text style={styles.cancelConfirmText}>
                  {isMutating ? "Cancelling…" : "Cancel order"}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={isMutating}
            onPress={onRequestCancel}
            style={styles.cancelLink}>
            <Text style={styles.cancelLinkText}>Cancel order</Text>
          </Pressable>
        )
      ) : null}
    </View>
  );
}

export default function OrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, error, isLoading, isMutating, reload, cancelOrder } =
    useCustomerOrders(user?.id);
  const [tab, setTab] = useState<OrderTab>("active");
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [showOlder, setShowOlder] = useState(false);

  const { recentOrders, olderOrders } = useMemo(() => {
    const cutoff = Date.now() - RECENT_WINDOW_MS;
    const recent: CustomerOrder[] = [];
    const older: CustomerOrder[] = [];
    for (const order of orders) {
      const createdAt = new Date(order.created_at).getTime();
      if (Number.isNaN(createdAt) || createdAt >= cutoff) recent.push(order);
      else older.push(order);
    }
    return { recentOrders: recent, olderOrders: older };
  }, [orders]);

  const visibleOrders = useMemo(
    () =>
      recentOrders.filter((order) =>
        tab === "active"
          ? activeStatuses.has(order.status)
          : !activeStatuses.has(order.status),
      ),
    [recentOrders, tab],
  );
  const olderVisibleOrders = useMemo(
    () =>
      olderOrders.filter((order) =>
        tab === "active"
          ? activeStatuses.has(order.status)
          : !activeStatuses.has(order.status),
      ),
    [olderOrders, tab],
  );
  const olderGroups = useMemo(() => {
    const groups = new Map<string, CustomerOrder[]>();
    for (const order of olderVisibleOrders) {
      const date = new Date(order.created_at);
      const key = Number.isNaN(date.getTime())
        ? "Earlier orders"
        : date.toLocaleDateString("en-PH", { month: "long", year: "numeric" });
      const group = groups.get(key);
      if (group) group.push(order);
      else groups.set(key, [order]);
    }
    return Array.from(groups.entries());
  }, [olderVisibleOrders]);
  const activeCount = recentOrders.filter((order) => activeStatuses.has(order.status)).length;

  const handleCancel = async (orderId: string) => {
    const success = await cancelOrder(orderId);
    if (success) setConfirmingOrderId(null);
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void reload()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/market");
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>YOUR PURCHASES</Text>
        <Text style={styles.title}>My orders</Text>
        <Text style={styles.intro}>
          Follow each order from confirmation through pickup or delivery. Orders older
          than 1 week are kept under past weeks and months.
        </Text>

        <View style={styles.tabs}>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === "active" }}
            onPress={() => setTab("active")}
            style={[styles.tab, tab === "active" && styles.tabActive]}>
            <Text style={[styles.tabText, tab === "active" && styles.tabTextActive]}>
              In progress
            </Text>
            {activeCount > 0 ? (
              <View style={[styles.tabCount, tab === "active" && styles.tabCountActive]}>
                <Text
                  style={[
                    styles.tabCountText,
                    tab === "active" && styles.tabCountTextActive,
                  ]}>
                  {activeCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === "history" }}
            onPress={() => setTab("history")}
            style={[styles.tab, tab === "history" && styles.tabActive]}>
            <Text style={[styles.tabText, tab === "history" && styles.tabTextActive]}>
              Past orders
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void reload()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && orders.length === 0 ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.loadingText}>Loading your orders…</Text>
          </View>
        ) : visibleOrders.length === 0 && !error ? (
          olderVisibleOrders.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name={tab === "active" ? "receipt-outline" : "time-outline"}
                  size={32}
                  color={MavoraColors.primary}
                />
              </View>
              <Text style={styles.emptyTitle}>
                {tab === "active" ? "Nothing in progress" : "No past orders yet"}
              </Text>
              <Text style={styles.emptyCopy}>
                {tab === "active"
                  ? "When you place an order, its updates will show up here."
                  : "Your completed and cancelled orders will be kept here."}
              </Text>
              <Link href="/market" asChild>
                <Pressable style={styles.browseButton}>
                  <Text style={styles.browseButtonText}>Explore the marketplace</Text>
                </Pressable>
              </Link>
            </View>
          ) : (
            <View style={styles.recentEmptyCard}>
              <Ionicons name="calendar-outline" size={22} color={MavoraColors.primary} />
              <Text style={styles.recentEmptyTitle}>No orders in the last 7 days</Text>
              <Text style={styles.recentEmptyCopy}>
                Your older orders are kept below under past weeks and months.
              </Text>
            </View>
          )
        ) : (
          <View style={styles.orderList}>
            {visibleOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                isMutating={isMutating}
                confirming={confirmingOrderId === order.id}
                onRequestCancel={() => setConfirmingOrderId(order.id)}
                onKeepOrder={() => setConfirmingOrderId(null)}
                onConfirmCancel={() => void handleCancel(order.id)}
              />
            ))}
          </View>
        )}

        {olderVisibleOrders.length > 0 ? (
          <View style={styles.olderSection}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowOlder((value) => !value)}
              style={styles.olderToggle}>
              <Ionicons name="archive-outline" size={20} color={MavoraColors.secondary} />
              <View style={styles.olderToggleCopy}>
                <Text style={styles.olderToggleTitle}>
                  {showOlder ? "Hide past weeks and months" : "See past weeks and months"}
                </Text>
                <Text style={styles.olderToggleCaption}>
                  {olderVisibleOrders.length}{" "}
                  {olderVisibleOrders.length === 1 ? "order" : "orders"} older than 1 week
                </Text>
              </View>
              <Ionicons
                name={showOlder ? "chevron-up" : "chevron-down"}
                size={18}
                color={MavoraColors.textSecondary}
              />
            </Pressable>

            {showOlder
              ? olderGroups.map(([month, groupOrders]) => (
                  <View key={month} style={styles.olderGroup}>
                    <Text style={styles.olderMonth}>{month}</Text>
                    <View style={styles.orderList}>
                      {groupOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          isMutating={isMutating}
                          confirming={confirmingOrderId === order.id}
                          onRequestCancel={() => setConfirmingOrderId(order.id)}
                          onKeepOrder={() => setConfirmingOrderId(null)}
                          onConfirmCancel={() => void handleCancel(order.id)}
                        />
                      ))}
                    </View>
                  </View>
                ))
              : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FAF8F5",
  },
  content: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 16,
  },
  backLinkText: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  intro: {
    marginTop: 6,
    marginBottom: 18,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  tab: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  tabActive: {
    backgroundColor: "#FCE9E0",
    borderColor: "#F2C9B8",
  },
  tabText: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  tabTextActive: {
    color: MavoraColors.primaryDark,
    fontWeight: "700",
  },
  tabCount: {
    minWidth: 19,
    height: 19,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "#F1EFED",
    alignItems: "center",
    justifyContent: "center",
  },
  tabCountActive: {
    backgroundColor: "#FFFFFF",
  },
  tabCountText: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "700",
  },
  tabCountTextActive: {
    color: MavoraColors.primaryDark,
  },
  orderList: {
    gap: 14,
  },
  orderCard: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    boxShadow: "0px 3px 12px rgba(35, 32, 29, 0.05)",
  },
  orderTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  orderHeading: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  orderHeadingCopy: { flexShrink: 1 },
  mascotBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF3EA",
    borderWidth: 1,
    borderColor: "#F5D9C8",
  },
  orderNumber: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  orderDate: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusPending: {
    backgroundColor: "#FFF2D8",
  },
  statusPreparing: {
    backgroundColor: "#E8F0FB",
  },
  statusComplete: {
    backgroundColor: "#E7F4EA",
  },
  statusCancelled: {
    backgroundColor: "#F2EFED",
  },
  statusText: {
    color: MavoraColors.textPrimary,
    fontSize: 10,
    fontWeight: "700",
  },
  storeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  storeName: {
    flexShrink: 1,
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  branchName: {
    flexShrink: 1,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  itemsList: {
    gap: 7,
    paddingVertical: 12,
  },
  orderItemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  orderItemName: {
    flex: 1,
    color: MavoraColors.textPrimary,
    fontSize: 12,
  },
  orderItemQuantity: {
    color: MavoraColors.textSecondary,
    fontWeight: "700",
  },
  orderItemPrice: {
    color: MavoraColors.textPrimary,
    fontSize: 11,
    fontWeight: "600",
  },
  moreItems: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    paddingBottom: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  detailText: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 11,
  },
  paymentLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  paymentValue: {
    color: "#9A6B18",
    fontSize: 11,
    fontWeight: "700",
  },
  paymentPaid: {
    color: MavoraColors.secondary,
  },
  paymentRejected: {
    color: MavoraColors.danger,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  totalLabel: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  totalValue: {
    color: MavoraColors.primary,
    fontSize: 16,
    fontWeight: "800",
  },
  cancelLink: {
    alignSelf: "flex-end",
    marginTop: 10,
    paddingVertical: 4,
  },
  cancelLinkText: {
    color: MavoraColors.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  trackLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    marginTop: 10,
    paddingVertical: 4,
  },
  trackLinkText: {
    color: MavoraColors.secondary,
    fontSize: 12,
    fontWeight: "700",
  },
  confirmBox: {
    marginTop: 12,
    padding: 11,
    borderRadius: 12,
    backgroundColor: "#FFF7F5",
    borderWidth: 1,
    borderColor: "#F3D5CF",
  },
  confirmText: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  confirmActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 9,
  },
  keepButton: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  keepButtonText: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  cancelConfirmButton: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 11,
    borderRadius: 9,
    backgroundColor: MavoraColors.danger,
  },
  cancelConfirmText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },
  recentEmptyCard: {
    alignItems: "center",
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    gap: 4,
  },
  recentEmptyTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  recentEmptyCopy: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
  },
  olderSection: {
    marginTop: 16,
    gap: 12,
  },
  olderToggle: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  olderToggleCopy: { flex: 1 },
  olderToggleTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  olderToggleCaption: {
    marginTop: 2,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  olderGroup: { gap: 8 },
  olderMonth: {
    marginTop: 4,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  loading: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
  },
  emptyState: {
    minHeight: 280,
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
  browseButton: {
    minHeight: 42,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  browseButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: {
    flex: 1,
    color: "#8B3029",
    fontSize: 12,
  },
  retryButton: {
    padding: 4,
  },
  retryText: {
    color: MavoraColors.primaryDark,
    fontSize: 12,
    fontWeight: "700",
  },
});
