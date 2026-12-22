import { Ionicons } from "@expo/vector-icons";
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
  fetchAdminBusinesses,
  reviewBusiness,
  type AdminBusiness,
} from "@/features/admin/presentation/controllers/admin.controller";

const FILTERS = ["all", "pending_approval", "trial", "active", "suspended", "rejected"] as const;

export default function AdminBusinessesScreen() {
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending_approval");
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

  const visible = useMemo(
    () => (filter === "all" ? businesses : businesses.filter((item) => item.status === filter)),
    [businesses, filter],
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
        Approve new sellers, watch active stores and see suspended accounts.
      </Text>

      <View style={styles.chipRow}>
        {FILTERS.map((item) => (
          <Pressable
            key={item}
            onPress={() => setFilter(item)}
            style={[styles.chip, filter === item && styles.chipActive]}>
            <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>
              {item.replace(/_/g, " ")}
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

      {isLoading && businesses.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="storefront-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>Nothing in this list</Text>
          <Text style={styles.secondaryText}>Choose another status above.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visible.map((business) => (
            <View key={business.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{business.name}</Text>
                  <Text style={styles.secondaryText}>Owner: {business.ownerName}</Text>
                </View>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{business.status.replace(/_/g, " ")}</Text>
                </View>
              </View>

              {business.status === "pending_approval" ? (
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
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600", textTransform: "capitalize" },
  chipTextActive: { color: MavoraColors.admin, fontWeight: "700" },
  list: { gap: 10 },
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 12 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#E8EBF5" },
  statusText: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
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
});
