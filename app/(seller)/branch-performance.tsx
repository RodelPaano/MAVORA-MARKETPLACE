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
  fetchBranchSales,
  type BranchSales,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerBusinesses,
  type SellerBusiness,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
];

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

export default function SellerBranchPerformanceScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const isUnlocked = workspace.features.has("multi_branch_reports");

  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState<BranchSales[]>([]);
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
      setRows(await fetchBranchSales([businessId], days));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to compare branches.");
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

  if (!workspace.isLoading && !isUnlocked) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Branch comparison</Text>
        <View style={styles.lockedCard}>
          <Ionicons name="lock-closed-outline" size={28} color={MavoraColors.secondary} />
          <Text style={styles.lockedTitle}>Growth and Business Plus</Text>
          <Text style={styles.secondaryText}>
            Compare the sales of every branch side by side. This report needs a Growth or
            Business Plus plan.
          </Text>
          <Pressable onPress={() => router.push("/subscription")} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>View plans</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const total = rows.reduce((sum, row) => sum + row.revenue, 0);
  const best = rows[0];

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
      <Text style={styles.title}>Branch comparison</Text>
      <Text style={styles.intro}>Sales of each branch for the period you choose.</Text>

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
          <Text style={styles.emptyTitle}>No business yet</Text>
          <Text style={styles.secondaryText}>Create a business to compare its branches.</Text>
        </View>
      ) : isLoading && rows.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Comparing branches…</Text>
        </View>
      ) : rows.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="git-compare-outline" size={34} color={MavoraColors.secondary} />
          <Text style={styles.emptyTitle}>No branch sales yet</Text>
          <Text style={styles.secondaryText}>
            Orders from this period will show here once your branches start selling.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Total sales</Text>
              <Text style={styles.metricValue}>{formatPrice(total)}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Top branch</Text>
              <Text numberOfLines={1} style={styles.metricValue}>
                {best?.branchName ?? "—"}
              </Text>
              <Text style={styles.metricHint}>{formatPrice(best?.revenue ?? 0)}</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Ranking</Text>
            {rows.map((row, index) => {
              const share = total > 0 ? Math.round((row.revenue / total) * 100) : 0;
              return (
                <View key={row.branchId} style={styles.rankRow}>
                  <Text style={styles.rankIndex}>{index + 1}</Text>
                  <View style={styles.rankCopy}>
                    <Text numberOfLines={1} style={styles.rankName}>
                      {row.branchName}
                    </Text>
                    <Text style={styles.secondaryText}>
                      {row.orders} order{row.orders === 1 ? "" : "s"} · {share}% of sales
                    </Text>
                    <View style={styles.track}>
                      <View
                        style={[
                          styles.trackFill,
                          {
                            width: `${Math.max(4, share)}%`,
                            backgroundColor: workspace.theme.accent,
                          },
                        ]}
                      />
                    </View>
                  </View>
                  <Text style={styles.rankValue}>{formatPrice(row.revenue)}</Text>
                </View>
              );
            })}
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
  metricValue: { marginTop: 5, color: MavoraColors.textPrimary, fontSize: 18, fontWeight: "800" },
  metricHint: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10 },
  card: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  rankRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  rankIndex: { width: 18, color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "800" },
  rankCopy: { flex: 1 },
  rankName: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  rankValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  track: {
    marginTop: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F1EEE9",
    overflow: "hidden",
  },
  trackFill: { height: 6, borderRadius: 3 },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  emptyState: {
    minHeight: 230,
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
  lockedCard: {
    alignItems: "center",
    gap: 10,
    padding: 22,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  lockedTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  primaryButton: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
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
