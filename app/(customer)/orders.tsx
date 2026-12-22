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
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import { OrderListControls } from "@/features/shared/presentation/components/order-list-controls";
import {
  ORDER_LIST_CATEGORIES,
  ORDER_LIST_SORTS,
  countOrdersByCategory,
  filterAndSortOrderList,
  type CustomerOrder,
  type OrderListCategory,
  type OrderListSort,
} from "@/features/orders/presentation/controllers/customer-orders.controller";
import { useCustomerOrders } from "@/features/orders/presentation/use-customer-orders";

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
          <OrderDoneCheck status={order.status} size={12} />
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
  const [orderCategory, setOrderCategory] = useState<OrderListCategory>("all");
  const [orderSort, setOrderSort] = useState<OrderListSort>("newest");
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => countOrdersByCategory(orders), [orders]);
  const visibleOrders = useMemo(
    () => filterAndSortOrderList(orders, orderCategory, orderSort),
    [orders, orderCategory, orderSort],
  );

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
          See all your orders in one place: pending, in progress, completed, and
          cancelled. Use the categories and sorting to find any order.
        </Text>

        <OrderListControls
          category={orderCategory}
          counts={categoryCounts}
          onCategoryChange={setOrderCategory}
          sort={orderSort}
          onSortChange={setOrderSort}
          accentColor={MavoraColors.primaryDark}
          activeBackground="#FCE9E0"
          activeBorder="#F2C9B8"
        />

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
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name={
                  orderCategory === "completed"
                    ? "checkmark-done-outline"
                    : orderCategory === "cancelled"
                      ? "close-circle-outline"
                      : "receipt-outline"
                }
                size={32}
                color={MavoraColors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>
              {orderCategory === "all"
                ? "No orders yet"
                : `No ${ORDER_LIST_CATEGORIES.find((item) => item.key === orderCategory)?.label.toLowerCase() ?? ""} orders`}
            </Text>
            <Text style={styles.emptyCopy}>
              {orderCategory === "all"
                ? "When you place an order, its updates will show up here."
                : "Choose another category to see your orders."}
            </Text>
            <Link href="/market" asChild>
              <Pressable style={styles.browseButton}>
                <Text style={styles.browseButtonText}>Explore the marketplace</Text>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>
              Showing {visibleOrders.length} of {orders.length}{" "}
              {orders.length === 1 ? "order" : "orders"} ·{" "}
              {ORDER_LIST_CATEGORIES.find((item) => item.key === orderCategory)?.label} ·{" "}
              {ORDER_LIST_SORTS.find((item) => item.key === orderSort)?.label}
            </Text>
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
          </>
        )}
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
  resultCount: {
    marginBottom: 10,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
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
    flexWrap: "wrap",
    gap: 8,
    rowGap: 8,
  },
  orderHeading: {
    flex: 1,
    minWidth: 150,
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
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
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
