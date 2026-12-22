import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  approveSellerOrder,
  fetchSellerOrder,
  getSellerCustomerVerificationPhotos,
  getSellerReceiptUrl,
  updateSellerOrderStatus,
  verifySellerPayment,
  type SellerOrder,
} from "@/features/seller/presentation/controllers/seller.controller";
import { OrderStatus, orderStatusLabel } from "@/core/constants/status";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

function nextOrderStatus(status: string, fulfillmentType: string): string | null {
  const isPickup = fulfillmentType === "pickup";
  switch (status) {
    case OrderStatus.pending:
      return OrderStatus.confirmed;
    case OrderStatus.confirmed:
      return OrderStatus.preparing;
    case OrderStatus.preparing:
      return isPickup ? OrderStatus.readyForPickup : OrderStatus.outForDelivery;
    case OrderStatus.readyForPickup:
      return OrderStatus.pickedUp;
    case OrderStatus.outForDelivery:
      return OrderStatus.delivered;
    default:
      return null;
  }
}

export function SellerOrderDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ orderId: string }>();
  const orderId = Array.isArray(params.orderId) ? params.orderId[0] : params.orderId;
  const { user } = useAuth();
  const userId = user?.id;
  const [order, setOrder] = useState<SellerOrder | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [idPhotoUrl, setIdPhotoUrl] = useState<string | null>(null);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(userId && orderId));
  const [isApprovingOrder, setIsApprovingOrder] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    if (!orderId || !userId) return null;
    const nextOrder = await fetchSellerOrder(orderId);
    const payment = nextOrder?.order_payments?.[0];
    const nextReceiptUrl = payment?.receipt_url
      ? await getSellerReceiptUrl(payment.receipt_url)
      : null;
    // Fetch customer ID photo and live selfie if available
    let nextIdPhotoUrl: string | null = null;
    let nextSelfieUrl: string | null = null;
    if (nextOrder?.customer_id) {
      const photos = await getSellerCustomerVerificationPhotos(nextOrder.customer_id);
      nextIdPhotoUrl = photos.idPhotoUrl;
      nextSelfieUrl = photos.selfieUrl;
    }
    return {
      order: nextOrder,
      receiptUrl: nextReceiptUrl,
      idPhotoUrl: nextIdPhotoUrl,
      selfieUrl: nextSelfieUrl,
    };
  }, [orderId, userId]);

  useEffect(() => {
    if (!orderId || !userId) return;
    let active = true;
    loadOrder()
      .then((result) => {
        if (!active || !result) return;
        setOrder(result.order);
        setReceiptUrl(result.receiptUrl);
        setIdPhotoUrl(result.idPhotoUrl);
        setSelfieUrl(result.selfieUrl);
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load this order.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadOrder, orderId, userId]);

  const reviewPayment = async (action: "approve" | "reject") => {
    const payment = order?.order_payments?.[0];
    if (!payment) return;
    setIsUpdatingPayment(true);
    setError(null);
    try {
      await verifySellerPayment(payment.id, action);
      const result = await loadOrder();
      if (result) {
        setOrder(result.order);
        setReceiptUrl(result.receiptUrl);
        setIdPhotoUrl(result.idPhotoUrl);
        setSelfieUrl(result.selfieUrl);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update payment status.");
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  const approveOrder = async () => {
    if (!order) return;
    setIsApprovingOrder(true);
    setError(null);
    try {
      await approveSellerOrder(order.id);
      const result = await loadOrder();
      if (result) {
        setOrder(result.order);
        setReceiptUrl(result.receiptUrl);
        setIdPhotoUrl(result.idPhotoUrl);
        setSelfieUrl(result.selfieUrl);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to approve this order.");
    } finally {
      setIsApprovingOrder(false);
    }
  };

  const advanceStatus = async () => {
    if (!order) return;
    const next = nextOrderStatus(order.status, order.fulfillment_type);
    if (!next) return;
    setIsUpdatingStatus(true);
    setError(null);
    try {
      await updateSellerOrderStatus(order.id, next);
      const result = await loadOrder();
      if (result) {
        setOrder(result.order);
        setReceiptUrl(result.receiptUrl);
        setIdPhotoUrl(result.idPhotoUrl);
        setSelfieUrl(result.selfieUrl);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update order status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const cancelOrder = async () => {
    if (!order) return;
    setIsApprovingOrder(true);
    setError(null);
    try {
      await updateSellerOrderStatus(order.id, "cancelled", "Order rejected by seller");
      const result = await loadOrder();
      if (result) {
        setOrder(result.order);
        setReceiptUrl(result.receiptUrl);
        setIdPhotoUrl(result.idPhotoUrl);
        setSelfieUrl(result.selfieUrl);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to cancel this order.");
    } finally {
      setIsApprovingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={MavoraColors.primary} />
        <Text style={styles.secondaryText}>Loading order…</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centered}>
        <Text style={styles.title}>Order unavailable</Text>
        <Text style={styles.secondaryText}>{error ?? "This order could not be found."}</Text>
        <Pressable onPress={() => router.back()} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back to orders</Text>
        </Pressable>
      </View>
    );
  }

  const payment = order.order_payments?.[0];
  const canVerify =
    payment?.status === "pending_verification" &&
    order.businesses?.owner_id === userId;

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Pressable onPress={() => router.back()} style={styles.backLink}>
        <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
        <Text style={styles.backText}>Back to orders</Text>
      </Pressable>

      <Text style={styles.eyebrow}>ORDER #{order.order_number}</Text>
      <Text style={styles.title}>Order details</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.sectionCard}>
        <Text style={styles.cardTitle}>{order.businesses?.business_name ?? "Business"}</Text>
        <Text style={styles.secondaryText}>{order.branches?.branch_name ?? "Branch"}</Text>
        <View style={styles.orderMetaRow}>
          <Text style={styles.orderMeta}>
            {order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"} ·{" "}
            {orderStatusLabel(order.status)}
          </Text>
          <OrderDoneCheck status={order.status} size={15} />
        </View>
        <Text style={styles.secondaryText}>
          Customer: {order.profiles?.full_name || (order.customer_id ? `Customer (${order.customer_id.substring(0, 8)}...)` : "Unknown")}
        </Text>
        {order.profiles?.phone_number ? (
          <Text style={styles.secondaryText}>
            Phone: {order.profiles.phone_number}
          </Text>
        ) : null}
        {order.delivery_address ? (
          <Text style={styles.secondaryText}>Deliver to: {order.delivery_address}</Text>
        ) : null}
        {order.status !== OrderStatus.pending && nextOrderStatus(order.status, order.fulfillment_type) ? (
          <Pressable
            accessibilityRole="button"
            disabled={isUpdatingStatus || isApprovingOrder}
            onPress={() => void advanceStatus()}
            style={[
              styles.orderApprovalButton,
              (isUpdatingStatus || isApprovingOrder) && styles.disabledButton,
            ]}>
            {isUpdatingStatus ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.approveButtonText}>
                Mark {orderStatusLabel(nextOrderStatus(order.status, order.fulfillment_type)!)}
              </Text>
            )}
          </Pressable>
        ) : null}
        {/* Confirm / Reject Order buttons - only for pending orders */}
        {order.status === OrderStatus.pending ? (
          <View style={styles.paymentActions}>
            <Pressable
              disabled={isApprovingOrder}
              onPress={() => void approveOrder()}
              style={[styles.approveButton, isApprovingOrder && styles.disabledButton]}>
              {isApprovingOrder ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.approveButtonText}>Confirm Order</Text>
              )}
            </Pressable>
            <Pressable
              disabled={isApprovingOrder}
              onPress={() => void cancelOrder()}
              style={[styles.rejectButton, isApprovingOrder && styles.disabledButton]}>
              <Text style={styles.rejectButtonText}>Reject Order</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Items</Text>
        {order.order_items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemCopy}>
              <Text style={styles.itemName}>{item.product_name}</Text>
              <Text style={styles.secondaryText}>
                {item.quantity} × {formatPrice(item.unit_price)}
              </Text>
            </View>
            <Text style={styles.itemSubtotal}>{formatPrice(item.subtotal)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.cardTitle}>Order total</Text>
          <Text style={styles.total}>{formatPrice(order.total)}</Text>
        </View>
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Payment</Text>
        <Text style={styles.secondaryText}>
          {payment?.payment_provider
            ? `${payment.payment_provider} e-wallet`
            : order.payment_method === "cod"
              ? "Cash on delivery"
              : order.payment_method === "cop"
                ? "Cash on pickup"
                : "Payment"}
        </Text>
        <Text style={styles.paymentStatus}>
          Status: {payment?.status ?? order.payment_status.replace(/_/g, " ")}
        </Text>
        {payment?.receipt_url ? (
          receiptUrl ? (
            <Image
              source={{ uri: receiptUrl }}
              resizeMode="contain"
              style={styles.receiptImage}
            />
          ) : (
            <Text style={styles.secondaryText}>Payment receipt is not available.</Text>
          )
        ) : null}
        {canVerify ? (
          <View style={styles.paymentActions}>
            <Pressable
              disabled={isUpdatingPayment}
              onPress={() => void reviewPayment("reject")}
              style={[styles.rejectButton, isUpdatingPayment && styles.disabledButton]}>
              <Text style={styles.rejectButtonText}>Reject receipt</Text>
            </Pressable>
            <Pressable
              disabled={isUpdatingPayment}
              onPress={() => void reviewPayment("approve")}
              style={[styles.approveButton, isUpdatingPayment && styles.disabledButton]}>
              {isUpdatingPayment ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.approveButtonText}>Approve payment</Text>
              )}
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Customer documents: compare the ID photo with the live selfie */}
      {idPhotoUrl || selfieUrl ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Customer documents</Text>
          <Text style={styles.secondaryText}>
            Compare the face on the ID with the live photo before you confirm the order.
          </Text>
          {idPhotoUrl ? (
            <View style={styles.photoBlock}>
              <Text style={styles.photoLabel}>ID photo</Text>
              <Image
                source={{ uri: idPhotoUrl }}
                resizeMode="contain"
                style={styles.receiptImage}
              />
            </View>
          ) : null}
          {selfieUrl ? (
            <View style={styles.photoBlock}>
              <Text style={styles.photoLabel}>Live photo (selfie)</Text>
              <Image
                source={{ uri: selfieUrl }}
                resizeMode="contain"
                style={styles.receiptImage}
              />
            </View>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 760, alignSelf: "center", padding: 20, paddingBottom: 112, backgroundColor: "#FAF8F5" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24, backgroundColor: "#FAF8F5" },
  backLink: { flexDirection: "row", alignItems: "center", gap: 7, alignSelf: "flex-start", paddingVertical: 6, marginBottom: 14 },
  backText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, marginBottom: 14, color: MavoraColors.textPrimary, fontSize: 27, fontWeight: "800" },
  sectionCard: { marginBottom: 12, padding: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14, backgroundColor: "#FFFFFF" },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  sectionTitle: { marginBottom: 8, color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  secondaryText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  orderMetaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 9 },
  orderMeta: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  orderApprovalButton: { minHeight: 44, marginTop: 14, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: MavoraColors.secondary },
  itemRow: { flexDirection: "row", justifyContent: "space-between", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F0ECE8" },
  itemCopy: { flex: 1 },
  itemName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  itemSubtotal: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  total: { color: MavoraColors.primary, fontSize: 15, fontWeight: "800" },
  paymentStatus: { marginTop: 7, color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  receiptImage: { width: "100%", height: 280, marginTop: 8, backgroundColor: "#F7F2ED" },
  photoBlock: { marginTop: 12 },
  photoLabel: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  paymentActions: { flexDirection: "row", gap: 9, marginTop: 14 },
  rejectButton: { minHeight: 44, flex: 1, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: MavoraColors.danger, borderRadius: 10 },
  rejectButtonText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "800" },
  approveButton: { minHeight: 44, flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: MavoraColors.secondary },
  approveButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  disabledButton: { opacity: 0.6 },
  error: { marginBottom: 10, padding: 10, borderRadius: 10, backgroundColor: "#FFF1EF", color: MavoraColors.danger, fontSize: 12 },
  secondaryButton: { minHeight: 40, justifyContent: "center", marginTop: 6, paddingHorizontal: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 10 },
  secondaryButtonText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
});
