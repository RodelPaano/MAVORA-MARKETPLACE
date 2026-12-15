import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { fetchAdminUsers, type AdminUser } from "@/features/admin/presentation/controllers/admin.controller";

const ROLE_FILTERS = ["all", "customer", "seller", "admin"] as const;

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [role, setRole] = useState<(typeof ROLE_FILTERS)[number]>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setUsers(await fetchAdminUsers());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load users.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((user) => {
      const roleMatch = role === "all" || user.role === role;
      const searchMatch =
        !term ||
        user.fullName.toLowerCase().includes(term) ||
        (user.phone ?? "").includes(term);
      return roleMatch && searchMatch;
    });
  }, [role, search, users]);

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.admin}
        />
      }>
      <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
      <Text style={styles.title}>Users</Text>
      <Text style={styles.intro}>Every account on the platform, newest first.</Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search by name or phone"
        placeholderTextColor="#8A817A"
        style={styles.search}
      />

      <View style={styles.chipRow}>
        {ROLE_FILTERS.map((item) => (
          <Pressable
            key={item}
            onPress={() => setRole(item)}
            style={[styles.chip, role === item && styles.chipActive]}>
            <Text style={[styles.chipText, role === item && styles.chipTextActive]}>
              {item}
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

      {isLoading && users.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No matching users</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {visible.map((user) => (
            <View key={user.id} style={styles.card}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={16} color={MavoraColors.admin} />
              </View>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>{user.fullName}</Text>
                <Text style={styles.secondaryText}>
                  {user.role}
                  {user.phone ? ` · ${user.phone}` : ""}
                </Text>
              </View>
              {user.isSuspended ? (
                <View style={styles.suspendedPill}>
                  <Text style={styles.suspendedText}>Suspended</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}

      <Text style={styles.note}>
        Role and suspension changes are protected by the database. Ask a developer to run the
        admin routine for those changes.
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
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 14,
    color: MavoraColors.textSecondary,
    fontSize: 13,
  },
  search: {
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10, marginBottom: 14 },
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
  suspendedPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#FFF1EF" },
  suspendedText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  note: { marginTop: 16, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 17 },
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
