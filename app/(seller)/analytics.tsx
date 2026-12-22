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
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchBusinessReport,
  fetchDailySales,
  type BusinessReport,
  type SalesDay,
} from "@/features/seller/presentation/controllers/seller.controller";
import { SalesBarChart } from "@/features/seller/presentation/components/sales-bar-chart";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";
import {
  fetchSellerBusinesses,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Days of bars the chart shows, even when the report covers 90 days. */
const CHART_DAYS = 14;

function barLabel(key: string) {
  const date = new Date(`${key}T00:00:00`);
  if (Number.isNaN(date.getTime())) return key;
  return date.toLocaleDateString("en-PH", { day: "numeric", month: "short" });
}

export default function SellerAnalyticsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<BusinessReport | null>(null);
  const [dailySales, setDailySales] = useState<SalesDay[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      void Promise.resolve().then(() => {
        if (active) setIsLoading(false);
      });
      return () => {
        active = false;
      };
    }
    fetchSellerBusinesses(user.id)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) => current ?? result[0]?.id ?? null);
        if (!result.length) setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Unable to load your businesses.");
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const load = useCallback(async () => {
    if (!businessId) return;
    setIsLoading(true);
    setError(null);
    try {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - (days - 1));
      const [nextReport, nextSales] = await Promise.all([
        fetchBusinessReport(businessId, isoDate(start), isoDate(end)),
        fetchDailySales([businessId], Math.min(days, CHART_DAYS)),
      ]);
      setReport(nextReport);
      setDailySales(nextSales);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load the report.");
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  }, [businessId, days]);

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
      <Text style={styles.title}>Analytics and reports</Text>
      <Text style={styles.intro}>Revenue, expenses and profit for the period you choose.</Text>

      {businesses.length > 1 ? (
        <View style={styles.chipRow}>
          {businesses.map((business) => (
            <Pressable
              key={business.id}
              onPress={() => setBusinessId(business.id)}
              style={[styles.chip, businessId === business.id && styles.chipActive]}>
              <Text
                style={[styles.chipText, businessId === business.id && styles.chipTextActive]}>
                {business.name}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.chipRow}>
        {RANGES.map((range) => (
          <Pressable
            key={range.days}
            onPress={() => setDays(range.days)}
            style={[styles.chip, days === range.days && styles.chipActive]}>
            <Text style={[styles.chipText, days === range.days && styles.chipTextActive]}>
              {range.label}
            </Text>
          </Pressable>
        ))}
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
          <Ionicons name="storefront-outline" size={34} color={MavoraColors.primary} />
          <Text style={styles.emptyTitle}>No business yet</Text>
          <Text style={styles.secondaryText}>
            Create or join a business to see its numbers.
          </Text>
        </View>
      ) : isLoading && !report ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Calculating…</Text>
        </View>
      ) : !report ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No report yet</Text>
          <Text style={styles.secondaryText}>Try another period.</Text>
        </View>
      ) : (
        <>
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Revenue</Text>
              <Text style={styles.metricValue}>{formatPrice(report.totalRevenue)}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Expenses</Text>
              <Text style={styles.metricValue}>{formatPrice(report.totalExpenses)}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Net profit</Text>
              <Text style={[styles.metricValue, report.netProfit < 0 && styles.metricNegative]}>
                {formatPrice(report.netProfit)}
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Average order</Text>
              <Text style={styles.metricValue}>{formatPrice(report.averageOrderValue)}</Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>
              Sales graph · last {Math.min(days, CHART_DAYS)} days
            </Text>
            <SalesBarChart
              accent={workspace.theme.accent}
              bars={dailySales.map((day) => ({
                label: barLabel(day.date),
                value: day.revenue,
              }))}
            />
            {workspace.features.has("multi_branch_reports") ? (
              <Pressable
                onPress={() => router.push("/branch-performance")}
                style={styles.compareLink}>
                <Text style={styles.compareLinkText}>Compare branches</Text>
                <Ionicons name="arrow-forward" size={13}
                  color={MavoraColors.primaryDark} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text style={styles.secondaryText}>Orders placed</Text>
              <Text style={styles.detailValue}>{report.totalOrders}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.secondaryText}>Completed</Text>
              <Text style={styles.detailValue}>{report.completedOrders}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.secondaryText}>Cancelled</Text>
              <Text style={styles.detailValue}>{report.cancelledOrders}</Text>
            </View>
          </View>
        </>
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
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.secondary, fontWeight: "700" },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 },
  metricCard: {
    flexGrow: 1,
    flexBasis: "46%",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  metricLabel: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  metricValue: { marginTop: 5, color: MavoraColors.textPrimary, fontSize: 19, fontWeight: "800" },
  metricNegative: { color: MavoraColors.danger },
  chartCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  chartTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  compareLink: { flexDirection: "row", alignItems: "center", gap: 5 },
  compareLinkText: {
    color: MavoraColors.primaryDark,
    fontSize: 11,
    fontWeight: "700",
  },
  detailCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  detailRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  detailValue: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  secondaryText: { color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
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
