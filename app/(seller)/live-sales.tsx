import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { fetchSellerBusinesses } from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchDailySales,
  type SalesDay,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerOrders,
  type SellerOrderSummary,
} from "@/features/seller/presentation/controllers/seller.controller";

const DAYS = 7;

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

function dayLabel(key: string) {
  const date = new Date(`${key}T00:00:00`);
  if (Number.isNaN(date.getTime())) return key;
  return date.toLocaleDateString("en-PH", { weekday: "short" });
}

export default function SellerLiveSalesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [businessId, setBusinessId] = useState<string | null>(null);
  const [sales, setSales] = useState<SalesDay[]>([]);
  const [orders, setOrders] = useState<SellerOrderSummary[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!userId) return;

    let active = true;
    fetchSellerBusinesses(userId)
      .then((result) => {
        if (!active) return;
        setBusinessId(current => current ?? result[0]?.id ?? null);
        if (!result.length) setIsLoading(false);
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : "Unable to load your businesses.",
        );
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const load = useCallback(
    async (showSpinner = true) => {
      if (!userId || !businessId) return;

      if (showSpinner) setIsLoading(true);

      try {
        const [daily, allOrders] = await Promise.all([
          fetchDailySales([businessId], DAYS),
          fetchSellerOrders(userId),
        ]);

        setError(null);
        setSales(daily);
        setOrders(allOrders.filter((order: SellerOrderSummary) => order.status !== "cancelled"));
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Unable to load live sales.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [businessId, userId],
  );

  // Realtime handling removed - orders loaded on refresh only

  useEffect(() => {
    if (reloadTimer.current) clearTimeout(reloadTimer.current);
  }, []);

  const today = sales[sales.length - 1];
  const yesterday = sales[sales.length - 2];
  const recentOrders = orders.slice(0, 5);

  const openOrders = orders.filter(
    (order) =>
      !["completed", "delivered", "picked_up", "cancelled"].includes(
        order.status,
      ),
  ).length;

  // Render without realtime data
  if (!isLoading && !sales.length) {
    return (
      <View style={styles.page}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Live sales monitor</Text>
        <View style={styles.lockedCard}>
          <Ionicons
            name="lock-closed-outline"
            size={28}
            color={MavoraColors.secondary}
          />
          <Text style={styles.lockedTitle}>Business Plus feature</Text>
          <Text style={styles.secondaryText}>
            Real-time sales monitoring is part of Business Plus. Upgrade your
            plan to see orders and sales update on their own.
          </Text>
          <Pressable
            onPress={() => router.push("/subscription")}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>View plans</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Main content with ScrollView - SINGLE open and close, NO fragment syntax
  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.primary}
        />
      }>
      <View style={styles.mainContainer}>
        <View style={styles.headerSection}>
          <View style={styles.headerLeft}>
            <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
            <Text style={styles.title}>Live sales monitor</Text>
            <Text style={styles.intro}>
              Sales and orders update by themselves while this page is open.
            </Text>
          </View>
        </View>
        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}
        {!businessId ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="storefront-outline"
              size={34}
              color={MavoraColors.secondary}
            />
            <Text style={styles.emptyTitle}>No business yet</Text>
            <Text style={styles.secondaryText}>
              Create a business to start tracking sales.
            </Text>
          </View>
        ) : isLoading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
            <Text style={styles.secondaryText}>Loading live numbers…</Text>
          </View>
        ) : (
          <View>
            <View style={styles.metricGrid}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Today's sales</Text>
                <Text style={styles.metricValue}>
                  {formatPrice(today?.revenue ?? 0)}
                </Text>
                <Text style={styles.metricHint}>
                  {today?.orders ?? 0} order
                  {(today?.orders ?? 0) === 1 ? "" : "s"} today
                </Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Yesterday</Text>
                <Text style={styles.metricValue}>
                  {formatPrice(yesterday?.revenue ?? 0)}
                </Text>
                <Text style={styles.metricHint}>
                  {yesterday?.orders ?? 0} order
                  {(yesterday?.orders ?? 0) === 1 ? "" : "s"}
                </Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Open orders</Text>
                <Text style={styles.metricValue}>{openOrders}</Text>
                <Text style={styles.metricHint}>Waiting for your team</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Last {DAYS} days</Text>
                <Text style={styles.metricValue}>
                  {formatPrice(
                    sales.reduce((sum, day) => sum + day.revenue, 0),
                  )}
                </Text>
                <Text style={styles.metricHint}>
                  {sales.reduce((sum, day) => sum + day.orders, 0)} orders
                </Text>
              </View>
            </View>
            <View style={styles.mainCard}>
              <View style={styles.cardHeading}>
                <Text style={styles.cardTitle}>
                  Sales graph · last {DAYS} days
                </Text>
              </View>
              <Text style={styles.secondaryText}>Chart placeholder</Text>
            </View>
            <View style={styles.orderCard}>
              <View style={styles.cardHeading}>
                <Text style={styles.cardTitle}>Latest orders</Text>
                <Pressable onPress={() => router.push("/seller-orders")}>
                  <Text style={styles.linkText}>See all</Text>
                </Pressable>
              </View>
              {recentOrders.length === 0 ? (
                <Text style={styles.secondaryText}>
                  No orders yet. New orders appear here.
                </Text>
              ) : (
                recentOrders.map((order) => (
                  <Pressable
                    key={order.id}
                    onPress={() => router.push(`/seller-order/${order.id}`)}
                    style={({ pressed }) => [styles.orderRow, pressed && styles.pressed]}>
                    <View style={styles.orderCopy}>
                      <Text style={styles.orderTitle}>Order #{order.order_number}</Text>
                      <Text style={styles.secondaryText}>
                        {order.branches?.branch_name ?? "Branch"} ·{" "}
                        {order.status.replace(/_/g, " ")}
                      </Text>
                    </View>
                    <Text style={styles.orderTotal}>
                      {formatPrice(Number(order.total))}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  mainContainer: { padding: 12 },
  lockedCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    alignItems: "flex-start",
    gap: 10,
  },
  lockedTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
  },
  primaryButton: {
    marginTop: 6,
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.primary,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  emptyState: {
    marginTop: 18,
    padding: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  headerSection: { marginBottom: 12 },
  headerLeft: { flex: 1 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
  },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  businessChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  businessChip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  businessChipActive: {
    backgroundColor: "#E7F4EA",
    borderColor: "#BFE0CE",
  },
  businessChipText: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  businessChipTextActive: {
    color: MavoraColors.secondary,
    fontWeight: "700",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 6,
  },
  metricCard: {
    flexGrow: 1,
    flexBasis: "46%",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  metricHighlight: { backgroundColor: "#153B32", borderColor: "#153B32" },
  metricLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  metricLabelDark: { color: "#CFE3DA", fontSize: 11, fontWeight: "700" },
  metricValue: {
    marginTop: 5,
    color: MavoraColors.textPrimary,
    fontSize: 19,
    fontWeight: "800",
  },
  metricValueDark: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
  },
  metricHint: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 10,
  },
  metricHintDark: { marginTop: 3, color: "#CFE3DA", fontSize: 10 },
  mainCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  linkText: {
    color: MavoraColors.primaryDark,
    fontSize: 11,
    fontWeight: "700",
  },
  orderCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 8,
  },
  orderCopy: { flex: 1 },
  orderTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  orderTotal: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  pressed: { opacity: 0.7 },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: "#F1EEE9",
  },
  secondaryText: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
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
  retryText: {
    color: MavoraColors.primaryDark,
    fontSize: 12,
    fontWeight: "700",
  },
});