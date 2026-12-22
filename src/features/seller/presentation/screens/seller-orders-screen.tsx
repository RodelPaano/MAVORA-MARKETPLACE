import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

import { MavoraColors } from "@/constants/theme";
import { orderStatusLabel } from "@/core/constants/status";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchSellerOrders,
  type SellerOrderSummary,
} from "@/features/seller/presentation/controllers/seller.controller";

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
  });

export function SellerOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;
  const [orders, setOrders] = useState<SellerOrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);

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
        Review incoming orders and verify wallet payment receipts.
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void reload()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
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
      ) : (
        <View style={styles.orderList}>
          {orders.map((order) => (
            <Pressable
              key={order.id}
              onPress={() => router.push(`/seller-order/${order.id}`)}
              style={({ pressed }) => [styles.orderCard, pressed && styles.pressed]}>
              <View style={styles.orderTop}>
                <View style={styles.orderCopy}>
                  <Text style={styles.orderNumber}>Order #{order.order_number}</Text>
                  <Text style={styles.secondaryText}>
                    {order.businesses?.business_name ?? "Your business"} ·{" "}
                    {order.branches?.branch_name ?? "Branch"}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color={MavoraColors.textSecondary}
                />
              </View>
              <View style={styles.orderBottom}>
                <Text style={styles.orderMeta}>
                  {order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"} ·{" "}
                  {orderStatusLabel(order.status)}
                </Text>
                <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
              </View>
              {order.payment_status === "pending_verification" ? (
                <View style={styles.pendingBadge}>
                  <Ionicons name="time-outline" size={14} color="#8C5D00" />
                  <Text style={styles.pendingText}>Payment proof needs review</Text>
                </View>
              ) : null}
            </Pressable>
          ))}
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
  orderList: { gap: 10 },
  orderCard: { padding: 14, borderRadius: 15, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  pressed: { opacity: 0.82 },
  orderTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  orderCopy: { flex: 1 },
  orderNumber: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  orderBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 13, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#F0ECE8" },
  orderMeta: { color: MavoraColors.textSecondary, fontSize: 11, textTransform: "capitalize" },
  orderTotal: { color: MavoraColors.primary, fontSize: 14, fontWeight: "800" },
  pendingBadge: { flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", marginTop: 10, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 12, backgroundColor: "#FFF4D9" },
  pendingText: { color: "#8C5D00", fontSize: 11, fontWeight: "700" },
  emptyState: { minHeight: 230, alignItems: "center", justifyContent: "center", gap: 10, padding: 20, borderRadius: 16, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: MavoraColors.divider },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
  errorCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12, padding: 11, borderRadius: 10, backgroundColor: "#FFF1EF" },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
