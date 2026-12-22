import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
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
  deleteAdminUser,
  fetchAdminUsers,
  matchesAdminPeriod,
  setAdminUserSuspended,
  type AdminPeriod,
  type AdminUser,
} from "@/features/admin/presentation/controllers/admin.controller";

const FILTERS = ["all", "customer", "seller", "admin", "restricted"] as const;

const formatDateTime = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const userInitial = (user: AdminUser) => {
  const source = user.fullName.trim() || user.email || "";
  return (source.charAt(0) || "U").toUpperCase();
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function AdminUsersScreen() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const nextUsers = await fetchAdminUsers();
      setUsers(nextUsers);
      setSelected((current) =>
        current ? nextUsers.find((user) => user.id === current.id) ?? null : null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load users.");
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

  const periodUsers = useMemo(
    () => users.filter((user) => matchesAdminPeriod(user.createdAt, period)),
    [period, users],
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return periodUsers.filter((user) => {
      const filterMatch =
        filter === "all" ||
        (filter === "restricted" ? user.isSuspended : user.role === filter);
      const searchMatch =
        !term ||
        user.fullName.toLowerCase().includes(term) ||
        (user.phone ?? "").toLowerCase().includes(term) ||
        (user.email ?? "").toLowerCase().includes(term) ||
        user.id.toLowerCase().includes(term);
      return filterMatch && searchMatch;
    });
  }, [filter, periodUsers, search]);

  const restrictedCount = periodUsers.filter((user) => user.isSuspended).length;
  const sellerCount = periodUsers.filter((user) => user.role === "seller").length;
  const filterCounts = {
    all: periodUsers.length,
    customer: periodUsers.filter((user) => user.role === "customer").length,
    seller: periodUsers.filter((user) => user.role === "seller").length,
    admin: periodUsers.filter((user) => user.role === "admin").length,
    restricted: restrictedCount,
  };

  const openDetails = (user: AdminUser) => {
    setSelected(user);
    setActionError(null);
    setConfirmDelete(false);
  };

  const closeDetails = () => {
    setSelected(null);
    setActionError(null);
    setConfirmDelete(false);
  };

  const toggleSuspended = async (user: AdminUser) => {
    setBusy(true);
    setActionError(null);
    try {
      await setAdminUserSuspended(user.id, !user.isSuspended);
      await load();
    } catch (cause) {
      setActionError(
        cause instanceof Error ? cause.message : "Unable to change this account.",
      );
    } finally {
      setBusy(false);
    }
  };

  const removeUser = async (user: AdminUser) => {
    setBusy(true);
    setActionError(null);
    try {
      await deleteAdminUser(user.id);
      setConfirmDelete(false);
      setSelected(null);
      await load();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Unable to delete this user.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.admin}
          />
        }>
        <View style={styles.header}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
          </View>
          <Text style={styles.title}>Users</Text>
          <Text style={styles.intro}>
            Every account on the platform, newest first. Tap a user to see full details.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E8EBF5" }]}>
              <Ionicons name="people-outline" size={16} color={MavoraColors.admin} />
            </View>
            <Text style={styles.summaryValue}>{users.length}</Text>
            <Text style={styles.summaryLabel}>Total users</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E7F4EA" }]}>
              <Ionicons name="storefront-outline" size={16} color={MavoraColors.success} />
            </View>
            <Text style={styles.summaryValue}>{sellerCount}</Text>
            <Text style={styles.summaryLabel}>Sellers</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#FFF1EF" }]}>
              <Ionicons name="ban-outline" size={16} color={MavoraColors.danger} />
            </View>
            <Text style={styles.summaryValue}>{restrictedCount}</Text>
            <Text style={styles.summaryLabel}>Restricted</Text>
          </View>
        </View>

        <AdminSearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, email, phone, or user ID"
        />
        <AdminPeriodTabs value={period} onChange={setPeriod} />

        <View style={styles.chipRow}>
          {FILTERS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.chip, filter === item && styles.chipActive]}>
              <Text style={[styles.chipText, filter === item && styles.chipTextActive]}>
                {item} ({filterCounts[item]})
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.resultCount}>
          Showing {visible.length} of {periodUsers.length} {periodUsers.length === 1 ? "user" : "users"}
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && users.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.admin} />
            <Text style={styles.secondaryText}>Loading users…</Text>
          </View>
        ) : visible.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="people-outline" size={30} color={MavoraColors.admin} />
            </View>
            <Text style={styles.emptyTitle}>No matching users</Text>
            <Text style={styles.secondaryText}>Try another search or filter.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {visible.map((user) => (
              <Pressable
                key={user.id}
                onPress={() => openDetails(user)}
                style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
                <View
                  style={[
                    styles.avatar,
                    user.isSuspended && { backgroundColor: "#FFF1EF" },
                  ]}>
                  <Text
                    style={[
                      styles.avatarText,
                      user.isSuspended && { color: MavoraColors.danger },
                    ]}>
                    {userInitial(user)}
                  </Text>
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {user.fullName}
                  </Text>
                  <Text style={styles.secondaryText} numberOfLines={1}>
                    {user.role}
                    {user.email ? ` · ${user.email}` : user.phone ? ` · ${user.phone}` : ""}
                  </Text>
                </View>
                <View style={styles.cardRight}>
                  {user.isSuspended ? (
                    <View style={styles.restrictedPill}>
                      <View style={styles.restrictedDot} />
                      <Text style={styles.restrictedText}>Restricted</Text>
                    </View>
                  ) : (
                    <View style={styles.activePill}>
                      <View style={styles.activeDot} />
                      <Text style={styles.activeText}>Active</Text>
                    </View>
                  )}
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={MavoraColors.textSecondary}
                  />
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={closeDetails}>
        <View style={styles.modalBackdrop}>
          {selected ? (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View
                  style={[
                    styles.avatar,
                    selected.isSuspended && { backgroundColor: "#FFF1EF" },
                  ]}>
                  <Text
                    style={[
                      styles.avatarText,
                      selected.isSuspended && { color: MavoraColors.danger },
                    ]}>
                    {userInitial(selected)}
                  </Text>
                </View>
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {selected.fullName}
                  </Text>
                  <Text style={styles.modalSubtitle}>{selected.email ?? "No email on record"}</Text>
                </View>
                <Pressable onPress={closeDetails} style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                showsVerticalScrollIndicator={false}>
                <View
                  style={[
                    styles.statusBanner,
                    selected.isSuspended
                      ? { backgroundColor: "#FFF1EF", borderColor: "#F3C9C4" }
                      : { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" },
                  ]}>
                  <Ionicons
                    name={selected.isSuspended ? "ban" : "checkmark-circle"}
                    size={18}
                    color={selected.isSuspended ? MavoraColors.danger : MavoraColors.success}
                  />
                  <View style={styles.statusBannerCopy}>
                    <Text
                      style={[
                        styles.statusBannerTitle,
                        {
                          color: selected.isSuspended
                            ? MavoraColors.danger
                            : MavoraColors.success,
                        },
                      ]}>
                      {selected.isSuspended ? "Account restricted" : "Account active"}
                    </Text>
                    <Text style={styles.secondaryText}>
                      {selected.isSuspended
                        ? "This user cannot use the app until you allow the account again."
                        : "This user can sign in and use the app."}
                    </Text>
                  </View>
                </View>

                <Text style={styles.sectionLabel}>User details</Text>
                <View style={styles.detailCard}>
                  <DetailRow label="Full name" value={selected.fullName} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Email" value={selected.email ?? "—"} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Phone" value={selected.phone ?? "—"} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Role" value={selected.role} />
                  <View style={styles.detailDivider} />
                  <DetailRow
                    label="Account status"
                    value={selected.isSuspended ? "Restricted" : "Active"}
                  />
                  <View style={styles.detailDivider} />
                  <DetailRow
                    label="Order restriction"
                    value={
                      selected.orderRestrictedUntil
                        ? `Until ${formatDateTime(selected.orderRestrictedUntil)}`
                        : "None"
                    }
                  />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Joined" value={formatDateTime(selected.createdAt)} />
                  <View style={styles.detailDivider} />
                  <DetailRow
                    label="Last updated"
                    value={formatDateTime(selected.updatedAt ?? selected.createdAt)}
                  />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Last sign in" value={formatDateTime(selected.lastSignInAt)} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="User ID" value={selected.id} />
                </View>

                {actionError ? (
                  <View style={styles.errorCard}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={16}
                      color={MavoraColors.danger}
                    />
                    <Text style={styles.errorText}>{actionError}</Text>
                  </View>
                ) : null}

                {selected.role === "admin" ? (
                  <View style={styles.protectedNote}>
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={16}
                      color={MavoraColors.admin}
                    />
                    <Text style={styles.protectedText}>
                      Admin accounts are protected. You cannot restrict or delete an admin.
                    </Text>
                  </View>
                ) : confirmDelete ? (
                  <View style={styles.confirmCard}>
                    <Text style={styles.confirmTitle}>Delete this user?</Text>
                    <Text style={styles.secondaryText}>
                      This removes the account and its login. This cannot be undone.
                    </Text>
                    <View style={styles.confirmActions}>
                      <Pressable
                        disabled={busy}
                        onPress={() => setConfirmDelete(false)}
                        style={styles.cancelButton}>
                        <Text style={styles.cancelText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        disabled={busy}
                        onPress={() => void removeUser(selected)}
                        style={styles.deleteButton}>
                        {busy ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                        )}
                        <Text style={styles.deleteText}>{busy ? "Deleting…" : "Delete user"}</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </ScrollView>

              {selected.role !== "admin" && !confirmDelete ? (
                <View style={styles.modalFooter}>
                  <Pressable
                    disabled={busy}
                    onPress={() => void toggleSuspended(selected)}
                    style={[
                      styles.restrictButton,
                      selected.isSuspended
                        ? { backgroundColor: "#E7F4EA", borderColor: "#BFE0CE" }
                        : { backgroundColor: "#FFF5D9", borderColor: "#F0D48A" },
                    ]}>
                    {busy ? (
                      <ActivityIndicator
                        size="small"
                        color={selected.isSuspended ? MavoraColors.success : "#9A6B00"}
                      />
                    ) : (
                      <Ionicons
                        name={selected.isSuspended ? "checkmark-circle-outline" : "ban-outline"}
                        size={16}
                        color={selected.isSuspended ? MavoraColors.success : "#9A6B00"}
                      />
                    )}
                    <Text
                      style={[
                        styles.restrictText,
                        { color: selected.isSuspended ? MavoraColors.success : "#9A6B00" },
                      ]}>
                      {selected.isSuspended ? "Allow user" : "Restrict user"}
                    </Text>
                  </Pressable>
                  <Pressable
                    disabled={busy}
                    onPress={() => setConfirmDelete(true)}
                    style={styles.deleteOutlineButton}>
                    <Ionicons name="trash-outline" size={16} color={MavoraColors.danger} />
                    <Text style={styles.deleteOutlineText}>Delete</Text>
                  </Pressable>
                </View>
              ) : selected.role === "admin" ? (
                <View style={styles.modalFooter}>
                  <Pressable onPress={closeDetails} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: MavoraColors.background,
  },
  header: { marginBottom: 16 },
  eyebrowRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: MavoraColors.admin },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 6, color: MavoraColors.textPrimary, fontSize: 30, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  summaryCard: {
    flexGrow: 1,
    minWidth: 140,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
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
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  searchInput: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  chipText: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  chipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  resultCount: {
    marginTop: 12,
    marginBottom: 10,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "600",
  },
  list: { gap: 10 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1F3B",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  cardPressed: { opacity: 0.85 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#E8EBF5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: MavoraColors.admin, fontSize: 15, fontWeight: "800" },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  cardRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  restrictedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  restrictedDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: MavoraColors.danger },
  restrictedText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#BFE0CE",
    backgroundColor: "#E7F4EA",
  },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: MavoraColors.success },
  activeText: { color: MavoraColors.success, fontSize: 10, fontWeight: "800" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 540,
    maxHeight: "90%",
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    shadowColor: "#101423",
    shadowOpacity: 0.25,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE4",
  },
  modalHeaderCopy: { flex: 1, minWidth: 0 },
  modalTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  modalSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  modalClose: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F1F3F8",
  },
  modalBody: { padding: 18, paddingBottom: 8 },
  statusBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  statusBannerCopy: { flex: 1 },
  statusBannerTitle: { fontSize: 12, fontWeight: "800" },
  sectionLabel: {
    marginBottom: 8,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  detailCard: {
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
    marginBottom: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 10,
  },
  detailLabel: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  detailValue: {
    flex: 1,
    textAlign: "right",
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  detailDivider: { height: 1, backgroundColor: "#EFEAE4" },
  protectedNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#E8EBF5",
    marginBottom: 8,
  },
  protectedText: { flex: 1, color: MavoraColors.admin, fontSize: 11, lineHeight: 16 },
  confirmCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
    marginBottom: 8,
  },
  confirmTitle: { color: MavoraColors.danger, fontSize: 13, fontWeight: "800" },
  confirmActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  cancelButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  cancelText: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  deleteButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 11,
    backgroundColor: MavoraColors.danger,
  },
  deleteText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  modalFooter: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
    backgroundColor: "#FFFFFF",
  },
  restrictButton: {
    flex: 1.4,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  restrictText: { fontSize: 13, fontWeight: "800" },
  deleteOutlineButton: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  deleteOutlineText: { color: MavoraColors.danger, fontSize: 13, fontWeight: "800" },
  closeButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FCFBF9",
  },
  closeButtonText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  emptyState: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EBF5",
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  retryButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
});
