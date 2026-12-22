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
  AdminPeriodTabs,
  AdminSearchField,
} from "@/features/admin/presentation/components/admin-list-controls";
import {
  fetchAdminBusinesses,
  fetchAdminUsers,
  matchesAdminPeriod,
  type AdminBusiness,
  type AdminPeriod,
  type AdminUser,
} from "@/features/admin/presentation/controllers/admin.controller";

type SellerRoleFilter = "all" | "seller" | "admin";

export default function AdminSellersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<SellerRoleFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextUsers, nextBusinesses] = await Promise.all([
        fetchAdminUsers(),
        fetchAdminBusinesses(),
      ]);
      setUsers(nextUsers);
      setBusinesses(nextBusinesses);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load sellers.");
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

  const sellers = useMemo(
    () => users.filter((user) => user.role === "seller" || user.role === "admin"),
    [users],
  );
  const storeCount = useMemo(() => {
    const counts = new Map<string, number>();
    for (const business of businesses) {
      const key = business.ownerName.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [businesses]);

  const base = useMemo(() => {
    const term = search.trim().toLowerCase();
    return sellers.filter((seller) => {
      if (!matchesAdminPeriod(seller.createdAt, period)) return false;
      if (!term) return true;
      return [seller.fullName, seller.email ?? "", seller.phone ?? "", seller.role]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [period, search, sellers]);

  const counts = useMemo(
    () => ({
      all: base.length,
      seller: base.filter((seller) => seller.role === "seller").length,
      admin: base.filter((seller) => seller.role === "admin").length,
    }),
    [base],
  );

  const visible = useMemo(
    () =>
      roleFilter === "all"
        ? base
        : base.filter((seller) => seller.role === roleFilter),
    [base, roleFilter],
  );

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
      <Text style={styles.title}>Sellers</Text>
      <Text style={styles.intro}>
        Accounts with a seller or admin role, and how many stores each one owns.
      </Text>

      <AdminSearchField
        value={search}
        onChangeText={setSearch}
        placeholder="Search seller name, email, phone, or role"
      />
      <AdminPeriodTabs value={period} onChange={setPeriod} />

      <View style={styles.chipRow}>
        {(
          [
            { key: "all", label: "All" },
            { key: "seller", label: "Sellers" },
            { key: "admin", label: "Admins" },
          ] as const
        ).map((item) => {
          const active = roleFilter === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setRoleFilter(item.key)}
              style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.label} ({counts[item.key]})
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

      {isLoading && sellers.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : sellers.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="briefcase-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No sellers yet</Text>
          <Text style={styles.secondaryText}>
            Approved applications appear here as seller accounts.
          </Text>
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="briefcase-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No matching sellers</Text>
          <Text style={styles.secondaryText}>Try another search, period, or role filter.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visible.map((seller) => {
            const stores = storeCount.get(seller.fullName.toLowerCase()) ?? 0;
            return (
              <View key={seller.id} style={styles.card}>
                <View style={styles.avatar}>
                  <Ionicons name="briefcase" size={16} color={MavoraColors.admin} />
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{seller.fullName}</Text>
                  <Text style={styles.secondaryText}>
                    {seller.role}
                    {seller.phone ? ` · ${seller.phone}` : ""}
                  </Text>
                </View>
                <View style={styles.storePill}>
                  <Text style={styles.storeText}>
                    {stores} {stores === 1 ? "store" : "stores"}
                  </Text>
                </View>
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
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  chipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  chipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  list: { gap: 9 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E8EBF5",
    alignItems: "center",
    justifyContent: "center",
  },
  cardCopy: { flex: 1 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11, textTransform: "capitalize" },
  storePill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#E7F4EA" },
  storeText: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800" },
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
