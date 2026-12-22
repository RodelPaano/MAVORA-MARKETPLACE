import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { orderPaymentStatusLabel, orderStatusLabel } from "@/core/constants/status";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import {
  AdminPeriodTabs,
  AdminSearchField,
} from "@/features/admin/presentation/components/admin-list-controls";
import {
  fetchAdminOrderDetails,
  fetchAdminOrders,
  groupAdminStoreOrdersByPeriod,
  summarizeAdminOrderStores,
  type AdminOrder,
  type AdminOrderDetails,
  type AdminPeriod,
} from "@/features/admin/presentation/controllers/admin.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

function paymentMethodLabel(method: string) {
  if (method === "cod") return "Cash on delivery";
  if (method === "cop") return "Cash on pickup";
  if (method === "gcash") return "GCash";
  return method;
}

function StaffDetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [details, setDetails] = useState<AdminOrderDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [storeSearch, setStoreSearch] = useState("");
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const params = useLocalSearchParams<{ orderId?: string }>();
  const paramOrderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const handledNotificationOrder = useRef<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setOrders(await fetchAdminOrders());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load orders.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const loadOrderDetails = useCallback(async (orderId: string) => {
    setDetails(null);
    setDetailsError(null);
    setIsLoadingDetails(true);
    try {
      const next = await fetchAdminOrderDetails(orderId);
      if (!next) {
        setDetailsError("This order could not be found.");
        return;
      }
      setDetails(next);
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to load order details.";
      setDetailsError(message || "Unable to load order details.");
    } finally {
      setIsLoadingDetails(false);
    }
  }, []);

  const openOrder = useCallback(
    async (order: AdminOrder) => {
      setSelectedOrder(order);
      await loadOrderDetails(order.id);
    },
    [loadOrderDetails],
  );

  const closeOrder = () => {
    setSelectedOrder(null);
    setDetails(null);
    setDetailsError(null);
  };

  useEffect(() => {
    if (!paramOrderId || isLoading || handledNotificationOrder.current === paramOrderId) return;
    handledNotificationOrder.current = paramOrderId;
    const target = orders.find((order) => order.id === paramOrderId);
    if (target) {
      void openOrder(target);
      return;
    }
    setSelectedOrder({
      id: paramOrderId,
      orderNumber: "",
      status: "",
      paymentStatus: "",
      total: 0,
      createdAt: "",
      businessId: "",
      businessName: "",
      branchName: "",
      customerName: "",
    });
    void loadOrderDetails(paramOrderId);
  }, [isLoading, loadOrderDetails, openOrder, orders, paramOrderId]);

  const totalPaid = useMemo(
    () =>
      (details?.payments ?? [])
        .filter((payment) => payment.status === "approved")
        .reduce((sum, payment) => sum + payment.amount, 0),
    [details],
  );

  const periodStores = useMemo(
    () => summarizeAdminOrderStores(orders, period),
    [orders, period],
  );
  const visibleStores = useMemo(() => {
    const needle = storeSearch.trim().toLowerCase();
    if (!needle) return periodStores;
    return periodStores.filter(
      (store) =>
        store.businessName.toLowerCase().includes(needle) ||
        store.branches.some((branch) => branch.toLowerCase().includes(needle)),
    );
  }, [periodStores, storeSearch]);
  const selectedStore =
    selectedStoreId !== null
      ? periodStores.find((store) => store.businessId === selectedStoreId) ?? null
      : null;
  const storeGroups = useMemo(
    () =>
      selectedStore
        ? groupAdminStoreOrdersByPeriod(selectedStore.orders, period)
        : [],
    [period, selectedStore],
  );
  const periodOrderCount = periodStores.reduce((sum, store) => sum + store.orders.length, 0);
  const periodValue = periodStores.reduce((sum, store) => sum + store.totalValue, 0);

  const storeInitial = (name: string) => (name.trim().charAt(0) || "S").toUpperCase();

  const renderOrderCard = (order: AdminOrder) => (
    <Pressable
      key={order.id}
      accessibilityRole="button"
      accessibilityLabel={`Order ${order.orderNumber} details`}
      onPress={() => void openOrder(order)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.cardTop}>
        <View style={styles.cardCopy}>
          <Text style={styles.cardTitle}>Order #{order.orderNumber}</Text>
          <Text style={styles.secondaryText}>Branch: {order.branchName}</Text>
          <Text style={styles.customerText}>Customer: {order.customerName}</Text>
        </View>
        <View style={styles.cardValue}>
          <Text style={styles.total}>{formatPrice(order.total)}</Text>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={MavoraColors.textSecondary}
            style={styles.chevron}
          />
        </View>
      </View>
      <View style={styles.metaRow}>
        <View style={styles.pill}>
          <OrderDoneCheck status={order.status} size={12} />
          <Text style={styles.pillText}>{orderStatusLabel(order.status)}</Text>
        </View>
        <View style={styles.pill}>
          <Text style={styles.pillText}>{orderPaymentStatusLabel(order.paymentStatus)}</Text>
        </View>
        <Text style={styles.metaText}>{formatDate(order.createdAt)}</Text>
      </View>
    </Pressable>
  );

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.page}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.admin}
          />
        }>
        {selectedStoreId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to all stores"
            onPress={() => setSelectedStoreId(null)}
            style={styles.backButton}>
            <Ionicons name="arrow-back" size={15} color={MavoraColors.admin} />
            <Text style={styles.backText}>All stores</Text>
          </Pressable>
        ) : null}
        <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
        <Text style={styles.title}>
          {selectedStoreId ? selectedStore?.businessName ?? "Store orders" : "Orders by store"}
        </Text>
        <Text style={styles.intro}>
          {selectedStoreId
            ? "Orders for this store, grouped by period. Tap an order to see full details."
            : "Choose a store to see its orders. Use the period filter to sort by days, weeks, or months."}
        </Text>

        {!selectedStoreId ? (
          <AdminSearchField
            value={storeSearch}
            onChangeText={setStoreSearch}
            placeholder="Search store or branch"
          />
        ) : null}
        <AdminPeriodTabs value={period} onChange={setPeriod} />

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryBtn}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && orders.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.admin} />
            <Text style={styles.secondaryText}>Loading orders…</Text>
          </View>
        ) : selectedStoreId ? (
          !selectedStore ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={32} color={MavoraColors.admin} />
              <Text style={styles.emptyTitle}>No orders in this period</Text>
              <Text style={styles.secondaryText}>
                Choose another period or go back to all stores.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectedStoreId(null)}
                style={styles.emptyBackButton}>
                <Text style={styles.emptyBackText}>Back to all stores</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.groupList}>
              <View style={styles.storeHero}>
                <View style={styles.storeCardTop}>
                  <View style={styles.storeIcon}>
                    <Text style={styles.storeIconText}>
                      {storeInitial(selectedStore.businessName)}
                    </Text>
                  </View>
                  <View style={styles.storeCopy}>
                    <Text style={styles.storeName}>{selectedStore.businessName}</Text>
                    <Text style={styles.secondaryText} numberOfLines={1}>
                      {selectedStore.branches.join(", ") || "No branch"}
                    </Text>
                  </View>
                </View>
                <View style={styles.storeStatRow}>
                  <View style={styles.storeStat}>
                    <Text style={styles.storeStatValue}>{selectedStore.orders.length}</Text>
                    <Text style={styles.storeStatLabel}>Orders</Text>
                  </View>
                  <View style={styles.storeStat}>
                    <Text style={styles.storeStatValue}>
                      {formatPrice(selectedStore.totalValue)}
                    </Text>
                    <Text style={styles.storeStatLabel}>Order value</Text>
                  </View>
                  <View style={styles.storeStat}>
                    <Text style={styles.storeStatValue}>
                      {formatDate(selectedStore.latestOrderAt).split(",")[0]}
                    </Text>
                    <Text style={styles.storeStatLabel}>Latest order</Text>
                  </View>
                </View>
              </View>
              {storeGroups.map((group) => (
                <View key={group.key} style={styles.groupBlock}>
                  <View style={styles.groupHeader}>
                    <Text style={styles.groupTitle}>{group.label}</Text>
                    <View style={styles.groupCount}>
                      <Text style={styles.groupCountText}>{group.orders.length}</Text>
                    </View>
                  </View>
                  <View style={styles.list}>{group.orders.map(renderOrderCard)}</View>
                </View>
              ))}
            </View>
          )
        ) : orders.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={32} color={MavoraColors.admin} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.secondaryText}>Customer orders will show here.</Text>
          </View>
        ) : visibleStores.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="storefront-outline" size={32} color={MavoraColors.admin} />
            <Text style={styles.emptyTitle}>
              {storeSearch.trim() ? "No matching stores" : "No orders in this period"}
            </Text>
            <Text style={styles.secondaryText}>
              {storeSearch.trim()
                ? "Try another store or branch name."
                : "Choose another period above to see older orders."}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            <Text style={styles.summaryLine}>
              {visibleStores.length} {visibleStores.length === 1 ? "store" : "stores"} ·{" "}
              {periodOrderCount} {periodOrderCount === 1 ? "order" : "orders"} ·{" "}
              {formatPrice(periodValue)}
            </Text>
            {visibleStores.map((store) => (
              <Pressable
                key={store.businessId}
                accessibilityRole="button"
                accessibilityLabel={`${store.businessName} orders`}
                onPress={() => setSelectedStoreId(store.businessId)}
                style={({ pressed }) => [styles.storeCard, pressed && styles.pressed]}>
                <View style={styles.storeCardTop}>
                  <View style={styles.storeIcon}>
                    <Text style={styles.storeIconText}>{storeInitial(store.businessName)}</Text>
                  </View>
                  <View style={styles.storeCopy}>
                    <Text style={styles.storeName} numberOfLines={1}>
                      {store.businessName}
                    </Text>
                    <Text style={styles.secondaryText} numberOfLines={1}>
                      {store.branches.length} {store.branches.length === 1 ? "branch" : "branches"}
                      {store.branches.length ? ` · ${store.branches.join(", ")}` : ""}
                    </Text>
                    <Text style={styles.customerText}>
                      Latest order: {formatDate(store.latestOrderAt)}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={MavoraColors.textSecondary}
                  />
                </View>
                <View style={styles.storeCardFooter}>
                  <View style={styles.storeStat}>
                    <Text style={styles.storeStatValue}>{store.orders.length}</Text>
                    <Text style={styles.storeStatLabel}>Orders</Text>
                  </View>
                  <View style={styles.storeStat}>
                    <Text style={styles.storeStatValue}>{formatPrice(store.totalValue)}</Text>
                    <Text style={styles.storeStatLabel}>Total order value</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={selectedOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={closeOrder}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderCopy}>
                <Text style={styles.modalTitle}>
                  Order #{details?.orderNumber ?? selectedOrder?.orderNumber ?? ""}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {details
                    ? `${details.businessName} → ${details.customerName}`
                    : selectedOrder
                      ? `${selectedOrder.businessName} · ${selectedOrder.customerName}`
                      : ""}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close order details"
                onPress={closeOrder}
                style={styles.modalClose}>
                <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalBody}
              showsVerticalScrollIndicator={false}>
              {isLoadingDetails ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="large" color={MavoraColors.admin} />
                  <Text style={styles.secondaryText}>Loading order details…</Text>
                </View>
              ) : detailsError ? (
                <View style={styles.errorCard}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={MavoraColors.danger}
                  />
                  <Text style={styles.errorText}>{detailsError}</Text>
                </View>
              ) : details ? (
                <>
                  <View style={styles.statusRow}>
                    <View style={styles.statusPill}>
                      <OrderDoneCheck status={details.status} size={13} />
                      <Text style={styles.statusPillText}>
                        {orderStatusLabel(details.status)}
                      </Text>
                    </View>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusPillText}>
                        {orderPaymentStatusLabel(details.paymentStatus)}
                      </Text>
                    </View>
                    <Text style={styles.orderDate}>{formatDate(details.createdAt)}</Text>
                  </View>

                  <View style={styles.amountBanner}>
                    <View style={styles.amountCopy}>
                      <Text style={styles.amountLabel}>Order total</Text>
                      <Text style={styles.amountValue}>{formatPrice(details.total)}</Text>
                    </View>
                    <View style={styles.amountBreakdown}>
                      <Text style={styles.amountSmall}>
                        Items: {formatPrice(details.subtotal)}
                      </Text>
                      <Text style={styles.amountSmall}>
                        Delivery: {formatPrice(details.deliveryFee)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.sectionLabel}>Customer</Text>
                  <View style={styles.detailCard}>
                    <StaffDetailRow label="Name" value={details.customerName} />
                    <View style={styles.divider} />
                    <StaffDetailRow label="Phone" value={details.customerPhone ?? "—"} />
                    <View style={styles.divider} />
                    <StaffDetailRow label="Email" value={details.customerEmail ?? "—"} />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Account status"
                      value={
                        details.customerSuspended
                          ? "Suspended"
                          : details.customerOrderRestrictedUntil
                            ? `Order restricted until ${formatDate(details.customerOrderRestrictedUntil)}`
                            : "Active"
                      }
                    />
                  </View>

                  <Text style={styles.sectionLabel}>Seller and branch</Text>
                  <View style={styles.detailCard}>
                    <StaffDetailRow label="Business" value={details.businessName} />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Owner"
                      value={details.businessOwnerName ?? "—"}
                    />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Business status"
                      value={(details.businessStatus ?? "—").replace(/_/g, " ")}
                    />
                    <View style={styles.divider} />
                    <StaffDetailRow label="Branch" value={details.branchName} />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Branch address"
                      value={details.branchAddress ?? "—"}
                    />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Branch contact"
                      value={details.branchContact ?? "—"}
                    />
                  </View>

                  <Text style={styles.sectionLabel}>Delivery and payment</Text>
                  <View style={styles.detailCard}>
                    <StaffDetailRow
                      label="Fulfillment"
                      value={details.fulfillmentType === "delivery" ? "Delivery" : "Pickup"}
                    />
                    <View style={styles.divider} />
                    <StaffDetailRow
                      label="Payment method"
                      value={paymentMethodLabel(details.paymentMethod)}
                    />
                    {details.deliveryAddress ? (
                      <>
                        <View style={styles.divider} />
                        <StaffDetailRow
                          label="Delivery address"
                          value={details.deliveryAddress}
                        />
                      </>
                    ) : null}
                    {details.pickupTime ? (
                      <>
                        <View style={styles.divider} />
                        <StaffDetailRow
                          label="Pickup time"
                          value={formatDate(details.pickupTime)}
                        />
                      </>
                    ) : null}
                    <View style={styles.divider} />
                    <StaffDetailRow label="Updated" value={formatDate(details.updatedAt)} />
                  </View>

                  <Text style={styles.sectionLabel}>
                    Items ({details.items.length})
                  </Text>
                  {details.items.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.secondaryText}>No items recorded.</Text>
                    </View>
                  ) : (
                    <View style={styles.itemList}>
                      {details.items.map((item) => (
                        <View key={item.id} style={styles.itemRow}>
                          <View style={styles.itemCopy}>
                            <Text style={styles.itemName}>{item.productName}</Text>
                            <Text style={styles.itemMeta}>
                              {item.quantity} × {formatPrice(item.unitPrice)} · cost{" "}
                              {formatPrice(item.unitCost)}
                            </Text>
                          </View>
                          <Text style={styles.itemSubtotal}>{formatPrice(item.subtotal)}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <Text style={styles.sectionLabel}>
                    Payments ({details.payments.length})
                  </Text>
                  {details.payments.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.secondaryText}>No online payment submitted.</Text>
                    </View>
                  ) : (
                    <View style={styles.itemList}>
                      {details.payments.map((payment) => (
                        <View key={payment.id} style={styles.itemRow}>
                          <View style={styles.itemCopy}>
                            <Text style={styles.itemName}>
                              {formatPrice(payment.amount)} · {payment.status}
                            </Text>
                            <Text style={styles.itemMeta}>
                              Submitted {formatDate(payment.createdAt)}
                              {payment.adminNotes ? ` · Note: ${payment.adminNotes}` : ""}
                            </Text>
                          </View>
                        </View>
                      ))}
                      {totalPaid > 0 ? (
                        <Text style={styles.paidText}>
                          Approved total: {formatPrice(totalPaid)}
                        </Text>
                      ) : null}
                    </View>
                  )}

                  <Text style={styles.sectionLabel}>
                    Status history ({details.statusHistory.length})
                  </Text>
                  {details.statusHistory.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.secondaryText}>No status history recorded.</Text>
                    </View>
                  ) : (
                    <View style={styles.timeline}>
                      {details.statusHistory.map((entry, index) => (
                        <View key={entry.id} style={styles.timelineRow}>
                          <View style={styles.timelineRail}>
                            <View style={styles.timelineDot} />
                            {index < details.statusHistory.length - 1 ? (
                              <View style={styles.timelineLine} />
                            ) : null}
                          </View>
                          <View style={styles.timelineCopy}>
                            <View style={styles.timelineStatusRow}>
                              <Text style={styles.timelineStatus}>
                                {orderStatusLabel(entry.status)}
                              </Text>
                              <OrderDoneCheck status={entry.status} size={13} />
                            </View>
                            <Text style={styles.itemMeta}>
                              {formatDate(entry.createdAt)}
                              {entry.changedByName ? ` · ${entry.changedByName}` : ""}
                            </Text>
                            {entry.notes ? (
                              <Text style={styles.timelineNotes}>{entry.notes}</Text>
                            ) : null}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              ) : null}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Pressable onPress={closeOrder} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#F7F8FB",
  },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  list: { gap: 9 },
  card: {
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  pressed: { opacity: 0.85 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  customerText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  cardValue: { alignItems: "flex-end", gap: 4 },
  total: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  chevron: { marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7, marginTop: 9 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#E8EBF5",
  },
  pillText: { color: MavoraColors.admin, fontSize: 10, fontWeight: "700" },
  metaText: { color: MavoraColors.textSecondary, fontSize: 10 },
  emptyState: {
    minHeight: 200,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  retryBtn: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, backgroundColor: "#FFFFFF" },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 600,
    maxHeight: "92%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  modalHeaderCopy: { flex: 1, minWidth: 0 },
  modalTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  modalSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  modalClose: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F1F3F8",
  },
  modalBody: { padding: 16, paddingBottom: 18 },
  modalLoading: { minHeight: 180, alignItems: "center", justifyContent: "center", gap: 10 },
  statusRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7 },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: "#E8EBF5",
  },
  statusPillText: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800" },
  orderDate: { marginLeft: "auto", color: MavoraColors.textSecondary, fontSize: 10 },
  amountBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 12,
    padding: 13,
    borderRadius: 14,
    backgroundColor: "#F5F6FC",
    borderWidth: 1,
    borderColor: "#E3E6F4",
  },
  amountCopy: { flex: 1 },
  amountLabel: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  amountValue: { marginTop: 2, color: MavoraColors.admin, fontSize: 21, fontWeight: "800" },
  amountBreakdown: { alignItems: "flex-end", gap: 2 },
  amountSmall: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "600" },
  sectionLabel: {
    marginTop: 16,
    marginBottom: 7,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  detailCard: {
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 9,
  },
  detailLabel: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  detailValue: {
    flex: 1,
    textAlign: "right",
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  divider: { height: 1, backgroundColor: "#EFEAE4" },
  itemList: {
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  itemCopy: { flex: 1, minWidth: 0 },
  itemName: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  itemMeta: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 10, lineHeight: 14 },
  itemSubtotal: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  paidText: { padding: 10, color: MavoraColors.success, fontSize: 11, fontWeight: "800" },
  emptyBox: {
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  timeline: { gap: 0 },
  timelineRow: { flexDirection: "row", gap: 10 },
  timelineRail: { width: 12, alignItems: "center" },
  timelineDot: {
    width: 9,
    height: 9,
    marginTop: 3,
    borderRadius: 5,
    backgroundColor: MavoraColors.admin,
  },
  timelineLine: { flex: 1, width: 2, marginTop: 2, backgroundColor: "#DDE1EE" },
  timelineCopy: { flex: 1, paddingBottom: 14 },
  timelineStatusRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  timelineStatus: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  timelineNotes: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 11,
    lineHeight: 16,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    minHeight: 32,
    paddingHorizontal: 10,
    marginBottom: 10,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#DDE1EE",
    backgroundColor: "#FFFFFF",
  },
  backText: { color: MavoraColors.admin, fontSize: 11.5, fontWeight: "800" },
  summaryLine: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 1,
  },
  storeCard: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  storeHero: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#DDE1EE",
    backgroundColor: "#FFFFFF",
  },
  storeCardTop: { flexDirection: "row", alignItems: "center", gap: 11 },
  storeIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EBF5",
  },
  storeIconText: { color: MavoraColors.admin, fontSize: 16, fontWeight: "800" },
  storeCopy: { flex: 1, minWidth: 0 },
  storeName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  storeCardFooter: {
    flexDirection: "row",
    gap: 10,
    marginTop: 11,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  storeStatRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  storeStat: {
    flex: 1,
    minWidth: 0,
    padding: 9,
    borderRadius: 10,
    backgroundColor: "#F7F8FB",
  },
  storeStatValue: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  storeStatLabel: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 9.5, fontWeight: "600" },
  groupList: { gap: 16 },
  groupBlock: { gap: 8 },
  groupHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  groupTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  groupCount: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: "#E8EBF5",
  },
  groupCountText: {
    color: MavoraColors.admin,
    fontSize: 10,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyBackButton: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#E8EBF5",
  },
  emptyBackText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "800" },
  modalFooter: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  closeButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FCFBF9",
  },
  closeButtonText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
});
