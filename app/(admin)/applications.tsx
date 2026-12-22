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
  fetchAdminApplications,
  matchesAdminPeriod,
  reviewApplication,
  type AdminApplication,
  type AdminPeriod,
} from "@/features/admin/presentation/controllers/admin.controller";

type ApplicationFilter = "all" | "pending" | "approved" | "rejected";

const STATUS_META: Record<
  "pending" | "approved" | "rejected",
  {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    pillBg: string;
    pillText: string;
  }
> = {
  pending: {
    label: "Pending",
    icon: "time-outline",
    iconBg: "#FFF5D9",
    iconColor: "#9A6B00",
    pillBg: "#FFF5D9",
    pillText: "#9A6B00",
  },
  approved: {
    label: "Approved",
    icon: "checkmark-circle-outline",
    iconBg: "#E7F4EA",
    iconColor: MavoraColors.success,
    pillBg: "#E7F4EA",
    pillText: MavoraColors.success,
  },
  rejected: {
    label: "Rejected",
    icon: "close-circle-outline",
    iconBg: "#FFF1EF",
    iconColor: MavoraColors.danger,
    pillBg: "#FFF1EF",
    pillText: MavoraColors.danger,
  },
};

const STATUS_ORDER: Record<string, number> = { pending: 0, approved: 1, rejected: 2 };

function statusKey(status: string): "pending" | "approved" | "rejected" {
  return status === "approved" || status === "rejected" ? status : "pending";
}

function sortApplications(list: AdminApplication[]) {
  return list
    .slice()
    .sort((a, b) => {
      const order = (STATUS_ORDER[a.status] ?? 3) - (STATUS_ORDER[b.status] ?? 3);
      if (order !== 0) return order;
      return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    });
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminApplicationsScreen() {
  const params = useLocalSearchParams<{ applicationId?: string }>();
  const focusApplicationId = Array.isArray(params.applicationId)
    ? params.applicationId[0]
    : params.applicationId;
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [filter, setFilter] = useState<ApplicationFilter>(focusApplicationId ? "all" : "pending");
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setApplications(await fetchAdminApplications());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load applications.");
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

  const review = async (applicationId: string, status: "approved" | "rejected") => {
    setBusyId(applicationId);
    setError(null);
    try {
      await reviewApplication(applicationId, status, null);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update this application.");
    } finally {
      setBusyId(null);
    }
  };

  const base = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications.filter((item) => {
      if (!matchesAdminPeriod(item.createdAt, period)) return false;
      if (!term) return true;
      return [item.businessName, item.applicantName, item.businessType ?? "", item.contactNumber ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [applications, period, search]);

  const counts = useMemo(
    () => ({
      pending: base.filter((item) => statusKey(item.status) === "pending").length,
      approved: base.filter((item) => statusKey(item.status) === "approved").length,
      rejected: base.filter((item) => statusKey(item.status) === "rejected").length,
    }),
    [base],
  );

  const visible = useMemo(() => {
    const sorted =
      filter === "all"
        ? sortApplications(base)
        : sortApplications(base.filter((item) => statusKey(item.status) === filter));
    if (!focusApplicationId) return sorted;
    const index = sorted.findIndex((item) => item.id === focusApplicationId);
    if (index <= 0) return sorted;
    return [sorted[index], ...sorted.slice(0, index), ...sorted.slice(index + 1)];
  }, [base, filter, focusApplicationId]);
  const focusApplication = useMemo(
    () =>
      focusApplicationId
        ? applications.find((item) => item.id === focusApplicationId) ?? null
        : null,
    [applications, focusApplicationId],
  );

  const grouped = useMemo(() => {
    if (filter !== "all") return null;
    return (["pending", "approved", "rejected"] as const)
      .map((status) => ({
        status,
        rows: visible.filter((item) => statusKey(item.status) === status),
      }))
      .filter((group) => group.rows.length > 0);
  }, [filter, visible]);

  const renderCard = (application: AdminApplication) => {
    const key = statusKey(application.status);
    const meta = STATUS_META[key];
    return (
      <View
        key={application.id}
        style={[
          styles.card,
          focusApplicationId === application.id && styles.cardFocused,
        ]}>
        <View style={styles.cardTop}>
          <View style={styles.cardCopy}>
            <Text style={styles.cardTitle}>{application.businessName}</Text>
            <Text style={styles.secondaryText}>
              {application.applicantName}
              {application.businessType ? ` · ${application.businessType}` : ""}
            </Text>
            {application.createdAt ? (
              <Text style={styles.dateText}>Sent {formatDate(application.createdAt)}</Text>
            ) : null}
          </View>
          <View style={[styles.statusPill, { backgroundColor: meta.pillBg }]}>
            <Text style={[styles.statusText, { color: meta.pillText }]}>
              {application.status}
            </Text>
          </View>
        </View>

        {application.description ? (
          <Text style={styles.bodyText}>{application.description}</Text>
        ) : null}
        {application.contactNumber ? (
          <Text style={styles.bodyText}>Contact: {application.contactNumber}</Text>
        ) : null}

        {key === "pending" ? (
          <View style={styles.actions}>
            <Pressable
              disabled={busyId === application.id}
              onPress={() => void review(application.id, "rejected")}
              style={styles.rejectButton}>
              <Text style={styles.rejectText}>Reject</Text>
            </Pressable>
            <Pressable
              disabled={busyId === application.id}
              onPress={() => void review(application.id, "approved")}
              style={styles.approveButton}>
              <Text style={styles.approveText}>
                {busyId === application.id ? "Working…" : "Approve"}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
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
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
          <Text style={styles.title}>Seller applications</Text>
          <Text style={styles.intro}>
            {counts.pending
              ? `${counts.pending} ${counts.pending === 1 ? "application is" : "applications are"} waiting for review.`
              : "No application is waiting for review."}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: filter === "all" }}
          onPress={() => setFilter("all")}
          style={[styles.allChip, filter === "all" && styles.allChipActive]}>
          <Text style={[styles.allChipText, filter === "all" && styles.allChipTextActive]}>
            All ({applications.length})
          </Text>
        </Pressable>
      </View>

      <AdminSearchField
        value={search}
        onChangeText={setSearch}
        placeholder="Search business, applicant, or type"
      />
      <AdminPeriodTabs value={period} onChange={setPeriod} />

      <View style={styles.summaryRow}>
        {(["pending", "approved", "rejected"] as const).map((status) => {
          const meta = STATUS_META[status];
          const active = filter === status;
          return (
            <Pressable
              key={status}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(status)}
              style={({ pressed }) => [
                styles.summaryCard,
                active && styles.summaryCardActive,
                pressed && styles.pressed,
              ]}>
              <View style={[styles.summaryIcon, { backgroundColor: meta.iconBg }]}>
                <Ionicons name={meta.icon} size={16} color={meta.iconColor} />
              </View>
              <Text style={styles.summaryValue}>{counts[status]}</Text>
              <Text style={[styles.summaryLabel, active && styles.summaryLabelActive]}>
                {meta.label}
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

      {focusApplication ? (
        <View style={styles.focusBanner}>
          <Ionicons name="notifications-outline" size={16} color={MavoraColors.admin} />
          <Text style={styles.focusBannerText}>
            Showing {focusApplication.businessName} from your notification.
          </Text>
        </View>
      ) : null}

      {isLoading && applications.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>
            {applications.length === 0
              ? "No applications yet"
              : `No ${filter === "all" ? "" : `${filter} `}applications`}
          </Text>
          <Text style={styles.secondaryText}>
            {applications.length === 0
              ? "New requests from customers appear here."
              : "Choose another status card above."}
          </Text>
        </View>
      ) : grouped ? (
        <View style={styles.groups}>
          {grouped.map((group) => {
            const meta = STATUS_META[group.status];
            return (
              <View key={group.status} style={styles.group}>
                <View style={styles.groupHeader}>
                  <View style={[styles.groupDot, { backgroundColor: meta.iconColor }]} />
                  <Text style={styles.groupTitle}>{meta.label}</Text>
                  <Text style={styles.groupCount}>{group.rows.length}</Text>
                </View>
                <View style={styles.list}>{group.rows.map(renderCard)}</View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.list}>{visible.map(renderCard)}</View>
      )}

      <Text style={styles.note}>
        Approving here marks the application as approved. The business itself is approved in the
        Businesses list, which also creates its trial subscription.
      </Text>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  headerCopy: { flex: 1, minWidth: 0 },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  allChip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  allChipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  allChipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  allChipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  summaryCard: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  summaryCardActive: {
    borderColor: MavoraColors.admin,
    backgroundColor: "#F5F6FC",
  },
  summaryIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  summaryValue: { color: MavoraColors.textPrimary, fontSize: 20, fontWeight: "800" },
  summaryLabel: { marginTop: 1, color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  summaryLabelActive: { color: MavoraColors.admin, fontWeight: "800" },
  pressed: { opacity: 0.85 },
  groups: { gap: 16 },
  group: { gap: 8 },
  groupHeader: { flexDirection: "row", alignItems: "center", gap: 7 },
  groupDot: { width: 8, height: 8, borderRadius: 4 },
  groupTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  groupCount: {
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: "#E8EBF5",
    color: MavoraColors.admin,
    fontSize: 10,
    fontWeight: "800",
    textAlign: "center",
    overflow: "hidden",
  },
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
  dateText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10 },
  bodyText: { marginTop: 8, color: MavoraColors.textPrimary, fontSize: 12, lineHeight: 18 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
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
  note: {
    marginTop: 16,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
  },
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
