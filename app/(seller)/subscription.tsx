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
import {
  fetchSellerSubscriptionOverview,
  type SellerSubscriptionOverview,
} from "@/features/subscription/presentation/controllers/subscription.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
};

const FEATURE_LABELS: Record<string, string> = {
  online_orders: "Online orders",
  pos: "Point of sale",
  booking: "Bookings",
  order_management: "Order management",
  expense_tracking: "Expense tracking",
  sales_reports: "Sales reports",
  inventory_alerts: "Low-stock alerts",
  analytics: "Analytics",
  advanced_analytics: "Advanced analytics",
  realtime_monitoring: "Real-time monitoring",
  multi_branch_reports: "Branch comparison",
  messaging: "Customer chat",
  order_notifications: "Order notifications",
  cancellation_notifications: "Cancellation alerts",
  product_video: "Product videos",
  store_customization: "Store customization",
};

const DAY = 24 * 60 * 60 * 1000;

/** How long the plan still runs, in whole days. Null when no end date is set. */
function daysLeftIn(plan: SellerSubscriptionOverview): number | null {
  const end = plan.currentPeriodEnd ?? plan.trialEndsAt;
  if (!end) return null;
  const endTime = new Date(end).getTime();
  if (Number.isNaN(endTime)) return null;
  return Math.ceil((endTime - Date.now()) / DAY);
}

/** plan_active needs an end date within the last 7 days, so 7 days is the grace. */
function planState(plan: SellerSubscriptionOverview): "active" | "ending" | "ended" {
  const days = daysLeftIn(plan);
  if (days === null) return "active";
  if (days < 0) return "ended";
  if (days <= 7) return "ending";
  return "active";
}

export default function SellerSubscriptionScreen() {
  const router = useRouter();
  const [overview, setOverview] = useState<SellerSubscriptionOverview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setOverview(await fetchSellerSubscriptionOverview());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your subscription.");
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
          tintColor={MavoraColors.primary}
        />
      }>
      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Subscription</Text>
      <Text style={styles.intro}>
        Your plan, its limits and the features your business can use today.
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/(seller)/renew")}
        style={styles.renewButton}>
        <Ionicons name="card-outline" size={17} color="#FFFFFF" />
        <Text style={styles.renewButtonText}>Renew or change plan</Text>
      </Pressable>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && overview.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading your plan…</Text>
        </View>
      ) : overview.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="card-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>No plan found</Text>
          <Text style={styles.secondaryText}>
            A plan is linked to your business once it is approved.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {overview.map((plan) => {
            const periodEnd = formatDate(plan.currentPeriodEnd);
            const trialEnd = formatDate(plan.trialEndsAt);
            const state = planState(plan);
            const days = daysLeftIn(plan);
            return (
              <View key={plan.businessId} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardCopy}>
                    <Text style={styles.businessName}>{plan.businessName}</Text>
                    <Text style={styles.planName}>{plan.planName}</Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusText}>{plan.status.replace(/_/g, " ")}</Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.banner,
                    state === "ending" && styles.bannerWarning,
                    state === "ended" && styles.bannerDanger,
                  ]}>
                  <Ionicons
                    name={
                      state === "active"
                        ? "checkmark-circle-outline"
                        : state === "ending"
                          ? "time-outline"
                          : "alert-circle-outline"
                    }
                    size={16}
                    color={
                      state === "active"
                        ? MavoraColors.secondary
                        : state === "ending"
                          ? "#8C5D00"
                          : MavoraColors.danger
                    }
                  />
                  <Text
                    style={[
                      styles.bannerText,
                      state === "ending" && styles.bannerTextWarning,
                      state === "ended" && styles.bannerTextDanger,
                    ]}>
                    {state === "active"
                      ? `Plan active${days === null ? "" : `, ${days} ${days === 1 ? "day" : "days"} left`}`
                      : state === "ending"
                        ? `${days} ${days === 1 ? "day" : "days"} left. Renew soon to keep online orders open.`
                        : `Plan ended ${days === 0 ? "today" : `${Math.abs(days ?? 0)} days ago`}. Online orders are paused until you renew.`}
                  </Text>
                </View>

                <Text style={styles.price}>{formatPrice(plan.monthlyPrice)} / month</Text>
                {plan.description ? (
                  <Text style={styles.secondaryText}>{plan.description}</Text>
                ) : null}

                <View style={styles.datesRow}>
                  {trialEnd ? (
                    <Text style={styles.dateText}>Trial ends {trialEnd}</Text>
                  ) : null}
                  {periodEnd ? (
                    <Text style={styles.dateText}>Paid until {periodEnd}</Text>
                  ) : null}
                </View>

                <View style={styles.limitsRow}>
                  <Text style={styles.limitText}>
                    Branches {plan.branchLimit ?? "∞"}
                  </Text>
                  <Text style={styles.limitText}>Staff {plan.staffLimit ?? "∞"}</Text>
                  <Text style={styles.limitText}>
                    Products {plan.productLimit ?? "∞"}
                  </Text>
                  <Text style={styles.limitText}>
                    Photos {plan.productImageLimit ?? "∞"}
                  </Text>
                </View>

                {plan.features.length ? (
                  <View style={styles.featureList}>
                    {plan.features.map((feature) => (
                      <View key={feature} style={styles.featureRow}>
                        <Ionicons
                          name="checkmark-circle"
                          size={15}
                          color={MavoraColors.secondary}
                        />
                        <Text style={styles.featureText}>
                          {FEATURE_LABELS[feature] ?? feature.replace(/_/g, " ")}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.secondaryText}>
                    This plan has no extra features listed.
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      )}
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
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 16,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  renewButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  renewButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  list: { gap: 12 },
  card: {
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1 },
  businessName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  planName: { marginTop: 2, color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: "#E7F4EA",
  },
  statusText: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800" },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#E7F4EA",
  },
  bannerWarning: { backgroundColor: "#FFF4D9" },
  bannerDanger: { backgroundColor: "#FFF1EF" },
  bannerText: { flex: 1, color: MavoraColors.secondary, fontSize: 11, lineHeight: 16, fontWeight: "600" },
  bannerTextWarning: { color: "#8C5D00" },
  bannerTextDanger: { color: MavoraColors.danger },
  price: { marginTop: 10, color: MavoraColors.textPrimary, fontSize: 18, fontWeight: "800" },
  secondaryText: { marginTop: 5, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  datesRow: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 8 },
  dateText: { color: MavoraColors.textSecondary, fontSize: 11 },
  limitsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F0ECE8",
  },
  limitText: { color: MavoraColors.textPrimary, fontSize: 11, fontWeight: "600" },
  featureList: { marginTop: 11, gap: 6 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  featureText: { color: MavoraColors.textPrimary, fontSize: 12, textTransform: "capitalize" },
  emptyState: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 17, fontWeight: "800" },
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
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
