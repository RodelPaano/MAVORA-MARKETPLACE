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
  deleteStaff,
  fetchAdminStaff,
  matchesAdminPeriod,
  setStaffBlocked,
  setStaffSuspended,
  type AdminPeriod,
  type AdminStaff,
} from "@/features/admin/presentation/controllers/admin.controller";

type StaffFilter = "all" | "active" | "suspended" | "blocked";

function effectiveState(staff: AdminStaff): "active" | "suspended" | "blocked" | "pending" {
  const status = (staff.memberStatus || "").toLowerCase();
  if (status === "deactivated" || status === "removed") return "blocked";
  if (status === "suspended" || staff.isSuspended) return "suspended";
  if (status === "pending") return "pending";
  return "active";
}

const STATE_META: Record<
  string,
  { label: string; bg: string; text: string }
> = {
  active: { label: "Active", bg: "#E7F4EA", text: MavoraColors.success },
  pending: { label: "Pending", bg: "#FFF5D9", text: "#9A6B00" },
  suspended: { label: "Suspended", bg: "#FFF5D9", text: "#9A6B00" },
  blocked: { label: "Blocked", bg: "#FFF1EF", text: MavoraColors.danger },
};

function formatDate(value: string | null) {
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
}

function initialFor(staff: AdminStaff) {
  const source = staff.fullName.trim() || staff.email || "";
  return (source.charAt(0) || "S").toUpperCase();
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function explainMigration(message: string) {
  return message || "Unable to load staff.";
}

export default function AdminStaffScreen() {
  const [staff, setStaff] = useState<AdminStaff[]>([]);
  const [filter, setFilter] = useState<StaffFilter>("all");
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminStaff | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setStaff(await fetchAdminStaff());
    } catch (cause) {
      setError(
        explainMigration(
          cause instanceof Error ? cause.message : "Unable to load staff.",
        ),
      );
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

  const base = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return staff.filter((member) => {
      if (!matchesAdminPeriod(member.createdAt, period)) return false;
      if (!needle) return true;
      return [
        member.fullName,
        member.email ?? "",
        member.businessName,
        member.roleName ?? "",
        member.branches ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [period, query, staff]);

  const counts = useMemo(() => {
    const result: Record<StaffFilter, number> = {
      all: base.length,
      active: 0,
      suspended: 0,
      blocked: 0,
    };
    for (const member of base) {
      const state = effectiveState(member);
      if (state === "active") result.active += 1;
      else if (state === "suspended") result.suspended += 1;
      else if (state === "blocked") result.blocked += 1;
    }
    return result;
  }, [base]);

  const visible = useMemo(
    () =>
      base.filter((member) => {
        const state = effectiveState(member);
        if (filter === "active" && state !== "active") return false;
        if (filter === "suspended" && state !== "suspended") return false;
        if (filter === "blocked" && state !== "blocked") return false;
        return true;
      }),
    [base, filter],
  );

  const refreshAfterAction = async (memberId: string) => {
    const next = await fetchAdminStaff();
    setStaff(next);
    const updated = next.find((item) => item.memberId === memberId) ?? null;
    setSelected(updated);
    if (!updated) setConfirmDelete(false);
  };

  const toggleSuspend = async (member: AdminStaff) => {
    setBusy(true);
    setActionError(null);
    try {
      const shouldSuspend = effectiveState(member) !== "suspended";
      await setStaffSuspended(member.memberId, shouldSuspend);
      await refreshAfterAction(member.memberId);
    } catch (cause) {
      setActionError(
        explainMigration(
          cause instanceof Error ? cause.message : "Unable to change this staff account.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleBlock = async (member: AdminStaff) => {
    setBusy(true);
    setActionError(null);
    try {
      const shouldBlock = effectiveState(member) !== "blocked";
      await setStaffBlocked(member.memberId, shouldBlock);
      await refreshAfterAction(member.memberId);
    } catch (cause) {
      setActionError(
        explainMigration(
          cause instanceof Error ? cause.message : "Unable to block this staff member.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const removeStaff = async (member: AdminStaff) => {
    setBusy(true);
    setActionError(null);
    try {
      await deleteStaff(member.memberId);
      setConfirmDelete(false);
      setSelected(null);
      await load();
    } catch (cause) {
      setActionError(
        explainMigration(
          cause instanceof Error ? cause.message : "Unable to delete this staff member.",
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const closeDetails = () => {
    if (busy) return;
    setSelected(null);
    setActionError(null);
    setConfirmDelete(false);
  };

  const selectedState = selected ? effectiveState(selected) : null;
  const selectedMeta = selectedState ? STATE_META[selectedState] : STATE_META.active;
  const isPosStaff = selected?.profileId === null;

  return (
    <>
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
        <Text style={styles.title}>Staff</Text>
        <Text style={styles.intro}>
          Monitor every staff membership across all sellers. Tap a staff member to see full
          details and to suspend, block, or delete access.
        </Text>

        <AdminPeriodTabs value={period} onChange={setPeriod} />

        <View style={styles.summaryRow}>
          {(
            [
              { key: "all", label: "All staff", count: counts.all, bg: "#E8EBF5", icon: "people-outline", color: MavoraColors.admin },
              { key: "active", label: "Active", count: counts.active, bg: "#E7F4EA", icon: "checkmark-circle-outline", color: MavoraColors.success },
              { key: "suspended", label: "Suspended", count: counts.suspended, bg: "#FFF5D9", icon: "pause-circle-outline", color: "#9A6B00" },
              { key: "blocked", label: "Blocked", count: counts.blocked, bg: "#FFF1EF", icon: "ban-outline", color: MavoraColors.danger },
            ] as const
          ).map((card) => {
            const active = filter === card.key;
            return (
              <Pressable
                key={card.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(card.key)}
                style={({ pressed }) => [
                  styles.summaryCard,
                  active && styles.summaryCardActive,
                  pressed && styles.pressed,
                ]}>
                <View style={[styles.summaryIcon, { backgroundColor: card.bg }]}>
                  <Ionicons name={card.icon} size={15} color={card.color} />
                </View>
                <Text style={styles.summaryValue}>{card.count}</Text>
                <Text style={[styles.summaryLabel, active && styles.summaryLabelActive]}>
                  {card.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <AdminSearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search staff, business, branch, or role"
        />

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryBtn}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && staff.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.admin} />
            <Text style={styles.secondaryText}>Loading staff…</Text>
          </View>
        ) : visible.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={32} color={MavoraColors.admin} />
            <Text style={styles.emptyTitle}>No staff here</Text>
            <Text style={styles.secondaryText}>
              {staff.length === 0
                ? "Seller staff accounts will appear here."
                : "Try another filter or search word."}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {visible.map((member) => {
              const state = effectiveState(member);
              const meta = STATE_META[state];
              return (
                <Pressable
                  key={member.memberId}
                  accessibilityRole="button"
                  accessibilityLabel={`${member.fullName} details`}
                  onPress={() => {
                    setSelected(member);
                    setActionError(null);
                    setConfirmDelete(false);
                  }}
                  style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
                  <View style={styles.cardTop}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initialFor(member)}</Text>
                    </View>
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {member.fullName}
                      </Text>
                      <Text style={styles.secondaryText} numberOfLines={1}>
                        {member.businessName}
                        {member.roleName ? ` · ${member.roleName}` : ""}
                      </Text>
                      <Text style={styles.secondaryText} numberOfLines={1}>
                        {member.branches ?? "No branch assigned"}
                        {member.staffType === "pos" ? " · POS staff" : ""}
                      </Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.statusText, { color: meta.text }]}>
                        {meta.label}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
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
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initialFor(selected)}</Text>
                </View>
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {selected.fullName}
                  </Text>
                  <Text style={styles.modalSubtitle} numberOfLines={1}>
                    {selected.businessName}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close staff details"
                  onPress={closeDetails}
                  style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                showsVerticalScrollIndicator={false}>
                <View style={styles.statusRow}>
                  <View style={[styles.statusPill, { backgroundColor: selectedMeta.bg }]}>
                    <Text style={[styles.statusText, { color: selectedMeta.text }]}>
                      Staff: {selectedMeta.label}
                    </Text>
                  </View>
                  {selected.profileId ? (
                    <View style={styles.statusPill}>
                      <Text style={styles.statusText}>
                        Account: {selected.isSuspended ? "Suspended" : "Active"}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.statusPill}>
                      <Text style={styles.statusText}>POS record only</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.sectionLabel}>Staff details</Text>
                <View style={styles.detailCard}>
                  <DetailRow label="Email" value={selected.email ?? "—"} />
                  <View style={styles.divider} />
                  <DetailRow label="Phone" value={selected.phone ?? "—"} />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Role"
                    value={selected.roleName ?? selected.memberRole ?? "Staff"}
                  />
                  <View style={styles.divider} />
                  <DetailRow label="Business" value={selected.businessName} />
                  <View style={styles.divider} />
                  <DetailRow label="Branches" value={selected.branches ?? "No branch assigned"} />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Staff type"
                    value={selected.staffType === "pos" ? "POS staff" : "Personal account"}
                  />
                  <View style={styles.divider} />
                  <DetailRow label="Joined" value={formatDate(selected.createdAt)} />
                  <View style={styles.divider} />
                  <DetailRow
                    label="Last sign in"
                    value={formatDate(selected.lastSignInAt)}
                  />
                  {selected.removedAt ? (
                    <>
                      <View style={styles.divider} />
                      <DetailRow label="Blocked at" value={formatDate(selected.removedAt)} />
                    </>
                  ) : null}
                </View>

                {actionError ? (
                  <View style={styles.errorCard}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color={MavoraColors.danger}
                    />
                    <Text style={styles.errorText}>{actionError}</Text>
                  </View>
                ) : null}

                {confirmDelete ? (
                  <View style={styles.confirmBox}>
                    <Text style={styles.confirmTitle}>Delete this staff account?</Text>
                    <Text style={styles.confirmText}>
                      This removes the login account permanently. If the account has orders or
                      other protected records, delete will fail. Use Suspend or Block instead.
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
                        onPress={() => void removeStaff(selected)}
                        style={styles.deleteConfirmButton}>
                        <Text style={styles.deleteConfirmText}>
                          {busy ? "Deleting…" : "Yes, delete permanently"}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <>
                    <Text style={styles.sectionLabel}>Actions</Text>
                    <Text style={styles.actionHint}>
                      Suspend pauses the account. Block removes staff access and locks the
                      account. Delete removes the account permanently.
                    </Text>
                    {selected.profileId ? (
                      <Pressable
                        disabled={busy}
                        onPress={() => void toggleSuspend(selected)}
                        style={[styles.actionButton, styles.suspendButton]}>
                        <Ionicons
                          name={selectedState === "suspended" ? "play-outline" : "pause-outline"}
                          size={16}
                          color="#9A6B00"
                        />
                        <Text style={styles.suspendText}>
                          {selectedState === "suspended"
                            ? "Reactivate staff account"
                            : "Suspend staff account"}
                        </Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      disabled={busy}
                      onPress={() => void toggleBlock(selected)}
                      style={[styles.actionButton, styles.blockButton]}>
                      <Ionicons
                        name={selectedState === "blocked" ? "lock-open-outline" : "ban-outline"}
                        size={16}
                        color={MavoraColors.danger}
                      />
                      <Text style={styles.blockText}>
                        {selectedState === "blocked" ? "Unblock staff" : "Block staff"}
                      </Text>
                    </Pressable>
                    <Pressable
                      disabled={busy}
                      onPress={() => setConfirmDelete(true)}
                      style={[styles.actionButton, styles.deleteButton]}>
                      <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                      <Text style={styles.deleteText}>Delete staff</Text>
                    </Pressable>
                  </>
                )}
              </ScrollView>

              <View style={styles.modalFooter}>
                <Pressable onPress={closeDetails} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </Pressable>
              </View>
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
    backgroundColor: "#F7F8FB",
  },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, marginBottom: 14, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: 12 },
  summaryCard: {
    flexGrow: 1,
    flexBasis: "46%",
    minWidth: 140,
    padding: 11,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  summaryCardActive: { borderColor: MavoraColors.admin, backgroundColor: "#F5F6FC" },
  summaryIcon: {
    width: 27,
    height: 27,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  summaryValue: { color: MavoraColors.textPrimary, fontSize: 19, fontWeight: "800" },
  summaryLabel: { marginTop: 1, color: MavoraColors.textSecondary, fontSize: 10.5, fontWeight: "600" },
  summaryLabelActive: { color: MavoraColors.admin, fontWeight: "800" },
  pressed: { opacity: 0.85 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 42,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  searchInput: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13, paddingVertical: 8 },
  list: { gap: 9 },
  card: {
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EBF5",
  },
  avatarText: { color: MavoraColors.admin, fontSize: 15, fontWeight: "800" },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  secondaryText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 15 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9, backgroundColor: "#E8EBF5" },
  statusText: { color: MavoraColors.admin, fontSize: 9.5, fontWeight: "800" },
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
    gap: 8,
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  retryBtn: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8, backgroundColor: "#FFFFFF" },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(16, 20, 35, 0.55)",
  },
  modalCard: {
    width: "100%",
    maxWidth: 540,
    maxHeight: "92%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 15,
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
  modalBody: { padding: 16, paddingBottom: 18 },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  sectionLabel: {
    marginTop: 15,
    marginBottom: 7,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  detailCard: {
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 9,
  },
  detailLabel: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  detailValue: {
    flex: 1,
    textAlign: "right",
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  divider: { height: 1, backgroundColor: "#EFEAE4" },
  actionHint: { marginBottom: 9, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  actionButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  suspendButton: { borderColor: "#F0D48A", backgroundColor: "#FFF5D9" },
  suspendText: { color: "#9A6B00", fontSize: 12.5, fontWeight: "800" },
  blockButton: { borderColor: "#F3C9C4", backgroundColor: "#FFF1EF" },
  blockText: { color: MavoraColors.danger, fontSize: 12.5, fontWeight: "800" },
  deleteButton: { borderColor: "#B23A2E", backgroundColor: "#B23A2E" },
  deleteText: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "800" },
  confirmBox: {
    marginTop: 14,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF8F7",
  },
  confirmTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  confirmText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  confirmActions: { flexDirection: "row", gap: 8, marginTop: 11 },
  cancelButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cancelText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "700" },
  deleteConfirmButton: {
    flex: 1.4,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: "#B23A2E",
  },
  deleteConfirmText: { color: "#FFFFFF", fontSize: 11.5, fontWeight: "800", textAlign: "center" },
  modalFooter: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  closeButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FCFBF9",
  },
  closeButtonText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
});
