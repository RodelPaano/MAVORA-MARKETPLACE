import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraBarcode } from "@/components/brand/mavora-barcode";
import { MavoraMascot } from "@/components/brand/mavora-mascot";
import {
  PaymentProviderBadge,
  resolvePaymentProvider,
} from "@/components/wallet/payment-provider-badge";
import { MavoraColors } from "@/constants/theme";
import {
  orderPaymentStatusLabel,
  orderStatusLabel,
} from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import {
  fetchCustomerOrder,
  type CustomerOrderDetail,
} from "@/features/orders/presentation/controllers/customer-orders.controller";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

function formatDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function CustomerOrderDetailScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ orderId: string }>();
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const [order, setOrder] = useState<CustomerOrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!userId || !orderId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const next = await fetchCustomerOrder(userId, orderId);
      setOrder(next);
      if (!next) setError("This order was not found in your account.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load this order.");
    } finally {
      setIsLoading(false);
    }
  }, [orderId, userId]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  if (isLoading && !order) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={MavoraColors.primary} />
        <Text style={styles.loadingText}>Loading your order…</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centered}>
        <Ionicons name="receipt-outline" size={34} color={MavoraColors.primary} />
        <Text style={styles.emptyTitle}>Order not available</Text>
        <Text style={styles.secondaryText}>{error ?? "This order could not be loaded."}</Text>
        <Pressable onPress={() => router.replace("/orders")} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Back to my orders</Text>
        </Pressable>
      </View>
    );
  }

  const orderNumber = String(order.order_number || order.id.slice(0, 8)).padStart(4, "0");
  const ewalletProvider =
    order.payment?.payment_provider ??
    (order.payment_method === "gcash" ? "GCash" : null);
  const ewalletBrand = resolvePaymentProvider(ewalletProvider, order.payment_method);
  const paymentMethodText =
    order.payment_method === "cod"
      ? "Cash on delivery"
      : order.payment_method === "cop"
        ? "Cash on pickup"
        : order.payment_method === "gcash"
          ? "GCash"
          : ewalletBrand?.label ?? "E-wallet";

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.replace("/orders")}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <View style={styles.titleRow}>
          <View style={styles.mascotBadge}>
            <MavoraMascot size={38} />
          </View>
          <View style={styles.titleCopy}>
            <Text style={styles.eyebrow}>ORDER TRACKING</Text>
            <Text style={styles.title}>Order #{orderNumber}</Text>
          </View>
        </View>
        <Text style={styles.secondaryText}>
          Placed {formatDate(order.created_at)}
          {order.businesses?.business_name ? ` at ${order.businesses.business_name}` : ""}
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Current status</Text>
          <View style={styles.statusValueRow}>
            <Text style={styles.statusValue}>{orderStatusLabel(order.status)}</Text>
            <OrderDoneCheck status={order.status} size={22} />
          </View>
          <Text style={styles.secondaryText}>
            {order.fulfillment_type === "pickup" ? "Pickup" : "Delivery"}
            {order.branches?.branch_name ? ` · ${order.branches.branch_name}` : ""}
          </Text>
        </View>

        <View style={styles.storeCard}>
          <View style={styles.storeIcon}>
            <Ionicons name="storefront" size={20} color={MavoraColors.secondary} />
          </View>
          <View style={styles.storeCopy}>
            <Text style={styles.storeLabel}>STORE</Text>
            <Text style={styles.storeName}>
              {order.businesses?.business_name ?? "Local store"}
            </Text>
            {order.branches?.branch_name ? (
              <Text style={styles.secondaryText}>{order.branches.branch_name}</Text>
            ) : null}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Progress</Text>
        <View style={styles.timeline}>
          {order.statusHistory.length === 0 ? (
            <Text style={styles.secondaryText}>No status updates recorded yet.</Text>
          ) : (
            order.statusHistory.map((entry, index) => (
              <View key={entry.id} style={styles.timelineRow}>
                <View style={styles.timelineMarker}>
                  <View
                    style={[
                      styles.timelineDot,
                      index === order.statusHistory.length - 1 && styles.timelineDotActive,
                    ]}
                  />
                  {index < order.statusHistory.length - 1 ? (
                    <View style={styles.timelineLine} />
                  ) : null}
                </View>
                <View style={styles.timelineCopy}>
                  <View style={styles.timelineTitleRow}>
                    <Text style={styles.timelineTitle}>{orderStatusLabel(entry.status)}</Text>
                    <OrderDoneCheck status={entry.status} size={14} />
                  </View>
                  <Text style={styles.secondaryText}>{formatDate(entry.created_at)}</Text>
                  {entry.notes ? (
                    <Text style={styles.timelineNotes}>{entry.notes}</Text>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </View>

        <Text style={styles.sectionTitle}>Items</Text>
        <View style={styles.card}>
          {order.order_items.map((item) => {
            const productRecord = Array.isArray(item.products)
              ? item.products[0] ?? null
              : item.products ?? null;
            const itemCode =
              productRecord?.barcode?.trim() || productRecord?.sku?.trim() || null;

            return (
              <View key={item.id} style={styles.itemBlock}>
                <View style={styles.itemRow}>
                  <Text style={styles.itemName}>
                    <Text style={styles.itemQuantity}>{item.quantity} × </Text>
                    {item.product_name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatPrice(Number(item.unit_price) * item.quantity)}
                  </Text>
                </View>
                {itemCode ? (
                  <View style={styles.barcodeBox}>
                    <MavoraBarcode code={itemCode} width={160} height={34} />
                    <Text selectable style={styles.barcodeText}>
                      {itemCode}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
          <View style={styles.totalRow}>
            <Text style={styles.secondaryText}>Subtotal</Text>
            <Text style={styles.itemPrice}>{formatPrice(order.subtotal)}</Text>
          </View>
          {Number(order.delivery_fee) > 0 ? (
            <View style={styles.totalRow}>
              <Text style={styles.secondaryText}>Delivery fee</Text>
              <Text style={styles.itemPrice}>{formatPrice(order.delivery_fee)}</Text>
            </View>
          ) : null}
          <View style={[styles.totalRow, styles.grandTotal]}>
            <Text style={styles.cardTitle}>Total</Text>
            <Text style={styles.totalValue}>{formatPrice(order.total)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payment</Text>
        <View style={styles.card}>
          <View style={styles.itemRow}>
            <Text style={styles.secondaryText}>Payment method</Text>
            <View style={styles.paymentMethodValue}>
              {ewalletBrand ? (
                <PaymentProviderBadge
                  provider={ewalletProvider}
                  paymentMethod={order.payment_method}
                  size={22}
                  showLabel={false}
                />
              ) : (
                <Ionicons
                  name={
                    order.payment_method === "cod" || order.payment_method === "cop"
                      ? "cash-outline"
                      : "wallet-outline"
                  }
                  size={16}
                  color={MavoraColors.textSecondary}
                />
              )}
              <Text style={styles.itemPrice}>{paymentMethodText}</Text>
            </View>
          </View>
          <View style={styles.itemRow}>
            <Text style={styles.secondaryText}>Payment status</Text>
            <Text
              style={[
                styles.itemPrice,
                order.payment_status === "paid" && styles.paymentPaidText,
                order.payment_status === "rejected" && styles.paymentRejectedText,
              ]}>
              {orderPaymentStatusLabel(order.payment_status)}
            </Text>
          </View>
          {order.payment_status === "paid" && ewalletBrand ? (
            <View style={styles.paidBanner}>
              <PaymentProviderBadge
                provider={ewalletProvider}
                paymentMethod={order.payment_method}
                size={34}
                showLabel={false}
              />
              <View style={styles.paidBannerCopy}>
                <Text style={styles.paidBannerTitle}>
                  Paid with {ewalletBrand.label}
                </Text>
                <Text style={styles.secondaryText}>
                  Your payment was approved using this e-wallet.
                </Text>
              </View>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={MavoraColors.secondary}
              />
            </View>
          ) : null}
          {order.payment_status === "pending_verification" ? (
            <Text style={styles.timelineNotes}>
              The seller is checking your receipt. Your order continues once the payment is
              approved.
            </Text>
          ) : null}
        </View>

        {order.fulfillment_type === "delivery" && order.delivery_address ? (
          <>
            <Text style={styles.sectionTitle}>Delivery address</Text>
            <View style={styles.card}>
              <Text style={styles.itemName}>{order.delivery_address}</Text>
            </View>
          </>
        ) : null}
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
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
    backgroundColor: "#FAF8F5",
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  titleCopy: { flexShrink: 1 },
  mascotBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF3EA",
    borderWidth: 1,
    borderColor: "#F5D9C8",
  },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: {
    marginTop: 3,
    marginBottom: 5,
    color: MavoraColors.textPrimary,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  secondaryText: { color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 18 },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 9,
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  statusCard: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  statusLabel: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "700" },
  storeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  storeIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E7F4EA",
  },
  storeCopy: { flex: 1 },
  storeLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  storeName: {
    marginTop: 2,
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
  },
  itemBlock: { gap: 8 },
  barcodeBox: {
    alignItems: "flex-start",
    gap: 4,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#FAF8F5",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  barcodeText: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.4,
  },
  paymentMethodValue: { flexDirection: "row", alignItems: "center", gap: 6 },
  paymentPaidText: { color: MavoraColors.secondary },
  paymentRejectedText: { color: MavoraColors.danger },
  paidBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginTop: 2,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#E7F4EA",
    borderWidth: 1,
    borderColor: "#CFE3D9",
  },
  paidBannerCopy: { flex: 1 },
  paidBannerTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  statusValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 3,
    marginBottom: 3,
  },
  statusValue: {
    color: MavoraColors.primary,
    fontSize: 20,
    fontWeight: "800",
  },
  timeline: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    gap: 2,
  },
  timelineRow: { flexDirection: "row", gap: 10 },
  timelineMarker: { alignItems: "center", width: 14 },
  timelineDot: {
    width: 9,
    height: 9,
    marginTop: 5,
    borderRadius: 5,
    backgroundColor: "#D9D3CC",
  },
  timelineDotActive: { backgroundColor: MavoraColors.secondary },
  timelineLine: { flex: 1, width: 1.5, marginVertical: 2, backgroundColor: "#EEE8E2" },
  timelineCopy: { flex: 1, paddingBottom: 12 },
  timelineTitleRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  timelineTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  timelineNotes: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  card: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    gap: 8,
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  itemName: { flex: 1, color: MavoraColors.textPrimary, fontSize: 12 },
  itemQuantity: { color: MavoraColors.textSecondary, fontWeight: "700" },
  itemPrice: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "600" },
  totalRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  grandTotal: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0ECE8",
  },
  totalValue: { color: MavoraColors.primary, fontSize: 17, fontWeight: "800" },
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
  loadingText: { color: MavoraColors.textSecondary, fontSize: 13 },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 19, fontWeight: "800" },
  primaryButton: {
    minHeight: 44,
    marginTop: 6,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
});
