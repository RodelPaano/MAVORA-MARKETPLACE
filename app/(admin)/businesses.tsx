import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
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
import {
  AdminPeriodTabs,
  AdminSearchField,
} from "@/features/admin/presentation/components/admin-list-controls";
import {
  fetchAdminBusinesses,
  matchesAdminPeriod,
  reviewBusiness,
  type AdminBusiness,
  type AdminPeriod,
} from "@/features/admin/presentation/controllers/admin.controller";

type BusinessState =
  | "pending_approval"
  | "trial"
  | "trial_ended"
  | "active"
  | "past_due"
  | "suspended"
  | "closed"
  | "rejected";

const STATE_META: Record<
  BusinessState,
  { label: string; bg: string; text: string; dot: string }
> = {
  pending_approval: { label: "Pending approval", bg: "#E8EBF5", text: MavoraColors.admin, dot: MavoraColors.admin },
  trial: { label: "On free trial", bg: "#FFF5D9", text: "#9A6B00", dot: "#C58A00" },
  trial_ended: { label: "Trial ended", bg: "#FFE9D6", text: "#9A4A00", dot: "#D46B00" },
  active: { label: "Active (paid)", bg: "#E7F4EA", text: MavoraColors.success, dot: MavoraColors.success },
  past_due: { label: "Past due", bg: "#FFF1EF", text: "#9B3A2E", dot: "#C0483A" },
  suspended: { label: "Suspended", bg: "#FCE8E6", text: MavoraColors.danger, dot: MavoraColors.danger },
  closed: { label: "Closed", bg: "#EEEEEE", text: "#555555", dot: "#777777" },
  rejected: { label: "Rejected", bg: "#FFF1EF", text: MavoraColors.danger, dot: MavoraColors.danger },
};

const FILTERS: BusinessState[] = [
  "pending_approval",
  "trial",
  "trial_ended",
  "active",
  "past_due",
  "suspended",
  "rejected",
  "closed",
];

function effectiveBusinessState(business: AdminBusiness): BusinessState {
  const raw = (business.status || "").toLowerCase();
  const sub = (business.subscriptionStatus || "").toLowerCase();
  const now = Date.now();
  const trialEnd = business.trialEndsAt ? new Date(business.trialEndsAt).getTime() : NaN;
  const periodEnd = business.currentPeriodEnd
    ? new Date(business.currentPeriodEnd).getTime()
    : NaN;

  if (raw === "pending_approval" || raw === "rejected" || raw === "closed") {
    return raw;
  }
  if (raw === "suspended") return "suspended";
  if (raw === "past_due") return "past_due";

  if (raw === "trial") {
    if (Number.isFinite(trialEnd) && trialEnd <= now) return "trial_ended";
    if (["expired", "past_due", "suspended", "cancelled"].includes(sub)) {
      return "trial_ended";
    }
    return "trial";
  }

  if (raw === "active") {
    if (sub === "suspended" || sub === "cancelled") return "suspended";
    if (sub === "past_due" || sub === "expired") return "past_due";
    if (Number.isFinite(periodEnd) && periodEnd <= now) return "past_due";
    return "active";
  }

  return "pending_approval";
}

function formatDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminBusinessesScreen() {
  const params = useLocalSearchParams<{ businessId?: string }>();
  const focusBusinessId = Array.isArray(params.businessId) ? params.businessId[0] : params.businessId;
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [filter, setFilter] = useState<"all" | BusinessState>("all");
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setBusinesses(await fetchAdminBusinesses());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load businesses.");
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

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const sorted = businesses
      .filter((business) => {
        if (!matchesAdminPeriod(business.createdAt, period)) return false;
        if (!term) return true;
        const state = effectiveBusinessState(business);
        return [business.name, business.ownerName, business.status, STATE_META[state].label]
          .join(" ")
          .toLowerCase()
          .includes(term);
      })
      .map((business) => ({
        business,
        state: effectiveBusinessState(business),
      }))
      .sort((a, b) => (b.business.createdAt ?? "").localeCompare(a.business.createdAt ?? ""));
    if (!focusBusinessId) return sorted;
    const index = sorted.findIndex((row) => row.business.id === focusBusinessId);
    if (index <= 0) return sorted;
    return [sorted[index], ...sorted.slice(0, index), ...sorted.slice(index + 1)];
  }, [businesses, focusBusinessId, period, search]);
  const focusBusiness = useMemo(
    () =>
      focusBusinessId
        ? businesses.find((business) => business.id === focusBusinessId) ?? null
        : null,
    [businesses, focusBusinessId],
  );

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: rows.length };
    for (const row of rows) {
      result[row.state] = (result[row.state] ?? 0) + 1;
    }
    return result;
  }, [rows]);

  const visible = useMemo(
    () => (filter === "all" ? rows : rows.filter((row) => row.state === filter)),
    [filter, rows],
  );

  const review = async (businessId: string, action: "approve" | "reject") => {
    setBusyId(businessId);
    setError(null);
    try {
      await reviewBusiness(businessId, action, null);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to review this business.");
    } finally {
      setBusyId(null);
    }
  };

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
      <Text style={styles.title}>Businesses</Text>
      <Text style={styles.intro}>
        Each store is grouped by its real billing state. A store leaves the free trial list as
        soon as its trial ends, even before a payment is sent.
      </Text>

      <AdminSearchField
        value={search}
        onChangeText={setSearch}
        placeholder="Search business, owner, or status"
      />
      <AdminPeriodTabs value={period} onChange={setPeriod} />

      <View style={styles.chipRow}>
        <Pressable
          onPress={() => setFilter("all")}
          style={[styles.chip, filter === "all" && styles.chipActive]}>
          <Text style={[styles.chipText, filter === "all" && styles.chipTextActive]}>
            All ({counts.all ?? 0})
          </Text>
        </Pressable>
        {FILTERS.map((item) => {
          const count = counts[item] ?? 0;
          const meta = STATE_META[item];
          const active = filter === item;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.chip, active && styles.chipActive]}>
              <View style={[styles.chipDot, { backgroundColor: meta.dot }]} />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {meta.label} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {focusBusiness ? (
        <View style={styles.focusBanner}>
          <Ionicons name="notifications-outline" size={16} color={MavoraColors.admin} />
          <Text style={styles.focusBannerText}>
            Showing {focusBusiness.name} from your notification.
          </Text>
        </View>
      ) : null}

      {isLoading && businesses.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="storefront-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>Nothing in this list</Text>
          <Text style={styles.secondaryText}>
            {search.trim() || period !== "all"
              ? "Try another search, period, or status above."
              : "Choose another status above."}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visible.map(({ business, state }) => {
            const meta = STATE_META[state];
            const trialEnd = formatDate(business.trialEndsAt);
            const periodEnd = formatDate(business.currentPeriodEnd);
            return (
              <View
                key={business.id}
                style={[
                  styles.card,
                  focusBusinessId === business.id && styles.cardFocused,
                ]}>
                <View style={styles.cardTop}>
                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{business.name}</Text>
                    <Text style={styles.secondaryText}>Owner: {business.ownerName}</Text>
                    {state === "trial" && trialEnd ? (
                      <Text style={styles.metaLine}>Free trial ends {trialEnd}</Text>
                    ) : null}
                    {state === "trial_ended" ? (
                      <Text style={[styles.metaLine, styles.warnLine]}>
                        Free trial used{trialEnd ? ` (ended ${trialEnd})` : ""} · waiting for a
                        subscription payment
                      </Text>
                    ) : null}
                    {state === "active" && periodEnd ? (
                      <Text style={styles.metaLine}>Paid period ends {periodEnd}</Text>
                    ) : null}
                    {state === "active" && !periodEnd ? (
                      <Text style={styles.metaLine}>Paid subscription</Text>
                    ) : null}
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.statusText, { color: meta.text }]}>{meta.label}</Text>
                  </View>
                </View>

                {state === "pending_approval" ? (
                  <View style={styles.actions}>
                    <Pressable
                      disabled={busyId === business.id}
                      onPress={() => void review(business.id, "reject")}
                      style={styles.rejectButton}>
                      <Text style={styles.rejectText}>Reject</Text>
                    </Pressable>
                    <Pressable
                      disabled={busyId === business.id}
                      onPress={() => void review(business.id, "approve")}
                      style={styles.approveButton}>
                      <Text style={styles.approveText}>
                        {busyId === business.id ? "Working…" : "Approve"}
                      </Text>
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
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chipDot: { width: 7, height: 7, borderRadius: 4 },
  chipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  list: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12 },
  metaLine: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  warnLine: { color: "#9A4A00", fontWeight: "700" },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: "800" },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 12 },
  rejectButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  rejectText: { color: MavoraColors.danger, fontSize: 12, fontWeight: "700" },
  approveButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  approveText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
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
  cardFocused: { borderWidth: 2, borderColor: MavoraColors.admin, backgroundColor: "#F7F9FF" },
  focusBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#B9C1DE",
    backgroundColor: "#E8EBF5",
  },
  focusBannerText: { flex: 1, minWidth: 0, color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
});
