import { Ionicons } from "@expo/vector-icons";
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
import { orderPaymentStatusLabel, orderStatusLabel } from "@/core/constants/status";
import { fetchAdminOrders, type AdminOrder } from "@/features/admin/presentation/controllers/admin.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.admin}
        />
      }>
      <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
      <Text style={styles.title}>Order monitoring</Text>
      <Text style={styles.intro}>The 100 newest orders across the platform.</Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && orders.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No orders yet</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {orders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>Order #{order.orderNumber}</Text>
                  <Text style={styles.secondaryText}>
                    {order.businessName} · {order.branchName}
                  </Text>
                </View>
                <Text style={styles.total}>{formatPrice(order.total)}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>{orderStatusLabel(order.status)}</Text>
                <Text style={styles.metaText}>
                  {orderPaymentStatusLabel(order.paymentStatus)}
                </Text>
                <Text style={styles.metaText}>{formatDate(order.createdAt)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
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
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11 },
  total: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 9 },
  metaText: { color: MavoraColors.textSecondary, fontSize: 11 },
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
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
});
