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
  fetchAdminUsers,
  type AdminBusiness,
  type AdminUser,
} from "@/features/admin/presentation/controllers/admin.controller";

export default function AdminSellersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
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
      ) : (
        <View style={styles.list}>
          {sellers.map((seller) => {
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
