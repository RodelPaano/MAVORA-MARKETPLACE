import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { OrderStatus, orderStatusLabel } from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import { OrderListControls } from "@/features/shared/presentation/components/order-list-controls";
import {
  ORDER_LIST_CATEGORIES,
  ORDER_LIST_SORTS,
  approveSellerOrder,
  countOrdersByCategory,
  fetchSellerOrders,
  filterAndSortOrderList,
  updateSellerOrderStatus,
  type OrderListCategory,
  type OrderListSort,
  type SellerOrderSummary,
} from "@/features/seller/presentation/controllers/seller.controller";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

const statusTone: Record<string, { bg: string; text: string }> = {
  [OrderStatus.pending]: { bg: "#FFF4D9", text: "#8C5D00" },
  [OrderStatus.confirmed]: { bg: "#E3F2FD", text: "#1565C0" },
  [OrderStatus.preparing]: { bg: "#F3E5F5", text: "#6A1B9A" },
  [OrderStatus.readyForPickup]: { bg: "#E0F2F1", text: "#00695C" },
  [OrderStatus.outForDelivery]: { bg: "#E8F5E9", text: "#2E7D32" },
  [OrderStatus.delivered]: { bg: "#E8F5E9", text: "#1B5E20" },
  [OrderStatus.pickedUp]: { bg: "#E8F5E9", text: "#1B5E20" },
  [OrderStatus.completed]: { bg: "#E8F5E9", text: "#1B5E20" },
  [OrderStatus.cancelled]: { bg: "#FFEBEE", text: "#B71C1C" },
};

export function SellerOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;
  const [orders, setOrders] = useState<SellerOrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<"confirm" | "reject" | null>(null);
  const [orderCategory, setOrderCategory] = useState<OrderListCategory>("all");
  const [orderSort, setOrderSort] = useState<OrderListSort>("newest");

  const categoryCounts = useMemo(() => countOrdersByCategory(orders), [orders]);
  const visibleOrders = useMemo(
    () => filterAndSortOrderList(orders, orderCategory, orderSort),
    [orders, orderCategory, orderSort],
  );

  const reload = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      setOrders(await fetchSellerOrders(userId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load seller orders.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchSellerOrders(userId)
      .then((result) => {
        if (active) {
          setOrders(result);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load seller orders.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const confirmOrder = async (orderId: string) => {
    if (busyOrderId) return;
    setBusyOrderId(orderId);
    setBusyAction("confirm");
    setActionError(null);
    try {
      await approveSellerOrder(orderId);
      setOrders(await fetchSellerOrders(userId ?? ""));
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Unable to confirm this order.");
    } finally {
      setBusyOrderId(null);
      setBusyAction(null);
    }
  };

  const rejectOrder = async (orderId: string) => {
    if (busyOrderId) return;
    setBusyOrderId(orderId);
    setBusyAction("reject");
    setActionError(null);
    try {
      await updateSellerOrderStatus(orderId, OrderStatus.cancelled, "Order rejected by seller");
      setOrders(await fetchSellerOrders(userId ?? ""));
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Unable to reject this order.");
    } finally {
      setBusyOrderId(null);
      setBusyAction(null);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void reload()}
          tintColor={MavoraColors.primary}
        />
      }>
      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Orders</Text>
      <Text style={styles.intro}>
        See all customer orders: pending, in progress, completed, and cancelled.
        Use the categories and sorting to find any order.
      </Text>

      <OrderListControls
        category={orderCategory}
        counts={categoryCounts}
        onCategoryChange={setOrderCategory}
        sort={orderSort}
        onSortChange={setOrderSort}
        accentColor={MavoraColors.secondary}
        activeBackground="#E7F4EA"
        activeBorder="#BFE0CE"
      />

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void reload()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {actionError ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{actionError}</Text>
        </View>
      ) : null}

      {orders.length > 0 ? (
        <Text style={styles.resultCount}>
          Showing {visibleOrders.length} of {orders.length} {orders.length === 1 ? "order" : "orders"} ·{" "}
          {ORDER_LIST_CATEGORIES.find((item) => item.key === orderCategory)?.label} ·{" "}
          {ORDER_LIST_SORTS.find((item) => item.key === orderSort)?.label}
        </Text>
      ) : null}

      {isLoading && !orders.length ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading orders…</Text>
        </View>
      ) : !orders.length && !error ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.secondaryText}>New customer orders will appear here.</Text>
        </View>
      ) : visibleOrders.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>No orders in this category</Text>
          <Text style={styles.secondaryText}>Choose another category to see your orders.</Text>
        </View>
      ) : (
        <View style={styles.orderList}>
          {visibleOrders.map((order) => {
            const isPending = order.status === OrderStatus.pending;
            const isBusy = busyOrderId === order.id;
            const tone = statusTone[order.status] ?? { bg: "#F1F1F1", text: MavoraColors.textSecondary };
            const customerName =
              order.profiles?.full_name?.trim() ||
              (order.customer_id ? `Customer (${order.customer_id.substring(0, 8)}…)` : "Unknown");

            return (
              <View key={order.id} style={styles.orderCard}>
                <Pressable
                  onPress={() => router.push(`/seller-order/${order.id}`)}
                  style={({ pressed }) => [styles.orderBody, pressed && styles.pressed]}>
                  <View style={styles.orderTop}>
                    <View style={styles.orderCopy}>
                      <Text style={styles.orderNumber}>Order #{order.order_number}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: tone.bg }]}>
                        <OrderDoneCheck status={order.status} size={12} color={tone.text} />
                        <Text style={[styles.statusText, { color: tone.text }]}>
                          {orderStatusLabel(order.status)}
                        </Text>
                      </View>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={19}
                      color={MavoraColors.textSecondary}
                    />
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons name="person-outline" size={14} color={MavoraColors.textSecondary} />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {customerName}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Ionicons name="storefront-outline" size={14} color={MavoraColors.textSecondary} />
                    <Text style={styles.infoText} numberOfLines={1}>
                      {order.businesses?.business_name ?? "Your business"} ·{" "}
                      {order.branches?.branch_name ?? "Branch"}
                    </Text>
                  </View>

                  <View style={styles.orderBottom}>
                    <Text style={styles.orderMeta}>
                      {order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"}
                    </Text>
                    <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                  </View>

                  <View style={styles.detailsLinkRow}>
                    <Ionicons
                      name="document-text-outline"
                      size={13}
                      color={MavoraColors.secondary}
                    />
                    <Text style={styles.detailsLinkText}>View order details</Text>
                  </View>

                  {order.payment_status === "pending_verification" ? (
                    <View style={styles.pendingBadge}>
                      <Ionicons name="time-outline" size={14} color="#8C5D00" />
                      <Text style={styles.pendingText}>Payment proof needs review</Text>
                    </View>
                  ) : null}
                </Pressable>

                {isPending ? (
                  <View style={styles.actions}>
                    <Pressable
                      accessibilityRole="button"
                      disabled={isBusy}
                      onPress={() => void rejectOrder(order.id)}
                      style={[
                        styles.rejectButton,
                        isBusy && styles.disabledButton,
                      ]}>
                      {isBusy && busyAction === "reject" ? (
                        <ActivityIndicator size="small" color={MavoraColors.danger} />
                      ) : (
                        <>
                          <Ionicons name="close-circle-outline" size={16} color={MavoraColors.danger} />
                          <Text style={styles.rejectButtonText}>Reject Order</Text>
                        </>
                      )}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      disabled={isBusy}
                      onPress={() => void confirmOrder(order.id)}
                      style={[
                        styles.confirmButton,
                        isBusy && styles.disabledButton,
                      ]}>
                      {isBusy && busyAction === "confirm" ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                          <Text style={styles.confirmButtonText}>Confirm Order</Text>
                        </>
                      )}
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 20, paddingBottom: 112, backgroundColor: "#FAF8F5" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, marginBottom: 16, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  resultCount: { marginBottom: 10, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  detailsLinkRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 8 },
  detailsLinkText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: "700" },
  orderList: { gap: 12 },
  orderCard: { borderRadius: 16, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF", overflow: "hidden" },
  orderBody: { padding: 14 },
  pressed: { opacity: 0.82 },
  orderTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  orderCopy: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  orderNumber: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: { fontSize: 10, fontWeight: "800" },
  secondaryText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  infoText: { flex: 1, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  orderBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#F0ECE8" },
  orderMeta: { color: MavoraColors.textSecondary, fontSize: 11, textTransform: "capitalize" },
  orderTotal: { color: MavoraColors.primary, fontSize: 15, fontWeight: "800" },
  pendingBadge: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", marginTop: 10, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: "#FFF4D9" },
  pendingText: { color: "#8C5D00", fontSize: 11, fontWeight: "700" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, padding: 14, paddingTop: 0 },
  rejectButton: { flex: 1, minWidth: 128, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1, borderColor: MavoraColors.danger, borderRadius: 12, backgroundColor: "#FFFFFF" },
  rejectButtonText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "800" },
  confirmButton: { flex: 1, minWidth: 128, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, backgroundColor: "#16A34A" },
  confirmButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  disabledButton: { opacity: 0.6 },
  emptyState: { minHeight: 230, alignItems: "center", justifyContent: "center", gap: 10, padding: 20, borderRadius: 16, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: MavoraColors.divider },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  errorCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12, padding: 11, borderRadius: 10, backgroundColor: "#FFF1EF" },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
