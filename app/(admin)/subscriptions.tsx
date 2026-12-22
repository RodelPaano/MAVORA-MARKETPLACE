import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
  fetchAdminSubscriptionPayments,
  fetchAdminSubscriptionReceiptUrl,
  matchesAdminPeriod,
  reviewSubscriptionPayment,
  type AdminPeriod,
  type AdminSubscriptionPayment,
} from "@/features/admin/presentation/controllers/admin.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const statusColor = (status: string) => {
  if (status === "approved") return { bg: "#E7F4EA", border: "#BFE0CE", text: MavoraColors.success };
  if (status === "rejected") return { bg: "#FFF1EF", border: "#F3C9C4", text: MavoraColors.danger };
  return { bg: "#FFF5D9", border: "#F0D48A", text: "#9A6B00" };
};

const statusLabel = (status: string) => {
  if (status === "pending") return "Pending review";
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return status;
};

const businessInitial = (name: string) => (name.trim().charAt(0) || "B").toUpperCase();

type PaymentFilter = "all" | "pending" | "approved" | "rejected";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export default function AdminSubscriptionsScreen() {
  const [payments, setPayments] = useState<AdminSubscriptionPayment[]>([]);
  const [filter, setFilter] = useState<PaymentFilter>("all");
  const [period, setPeriod] = useState<AdminPeriod>("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminSubscriptionPayment | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [isLoadingReceipt, setIsLoadingReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const params = useLocalSearchParams<{ paymentId?: string }>();
  const paramPaymentId = Array.isArray(params.paymentId) ? params.paymentId[0] : params.paymentId;
  const handledPayment = useRef<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const nextPayments = await fetchAdminSubscriptionPayments();
      setPayments(nextPayments);
      setSelected((current) =>
        current ? nextPayments.find((payment) => payment.id === current.id) ?? null : null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load subscription payments.");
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

  const openDetails = useCallback(async (payment: AdminSubscriptionPayment) => {
    setSelected(payment);
    setReceiptUrl(null);
    setReceiptError(null);
    if (!payment.receiptPath) return;
    setIsLoadingReceipt(true);
    try {
      const url = await fetchAdminSubscriptionReceiptUrl(payment.receiptPath);
      setReceiptUrl(url);
    } catch (cause) {
      setReceiptError(cause instanceof Error ? cause.message : "Unable to load the receipt.");
    } finally {
      setIsLoadingReceipt(false);
    }
  }, []);

  useEffect(() => {
    if (!paramPaymentId || isLoading || handledPayment.current === paramPaymentId) return;
    handledPayment.current = paramPaymentId;
    const target = payments.find((payment) => payment.id === paramPaymentId);
    if (target) void openDetails(target);
  }, [isLoading, openDetails, paramPaymentId, payments]);

  const closeDetails = () => {
    setSelected(null);
    setReceiptUrl(null);
    setReceiptError(null);
  };

  const review = async (paymentId: string, action: "approve" | "reject") => {
    setBusyId(paymentId);
    setError(null);
    try {
      await reviewSubscriptionPayment(paymentId, action, null);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to review this payment.");
    } finally {
      setBusyId(null);
    }
  };

  const basePayments = useMemo(() => {
    const term = search.trim().toLowerCase();
    return payments.filter((payment) => {
      if (!matchesAdminPeriod(payment.createdAt, period)) return false;
      if (!term) return true;
      return [
        payment.businessName,
        payment.planName ?? "",
        payment.method,
        payment.reference ?? "",
        payment.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [payments, period, search]);
  const pendingCount = basePayments.filter((payment) => payment.status === "pending").length;
  const approvedCount = basePayments.filter((payment) => payment.status === "approved").length;
  const rejectedCount = basePayments.filter((payment) => payment.status === "rejected").length;
  const visiblePayments =
    filter === "all" ? basePayments : basePayments.filter((payment) => payment.status === filter);
  const filterLabel =
    filter === "pending" ? "pending" : filter === "approved" ? "approved" : filter === "rejected" ? "rejected" : "";

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.page}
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
          <Text style={styles.title}>Subscriptions</Text>
          <Text style={styles.intro}>
            {pendingCount
              ? `${pendingCount} ${pendingCount === 1 ? "payment is" : "payments are"} waiting for review. Tap a payment to see its details.`
              : "No subscription payment is waiting for review. Tap a payment to see its details."}
          </Text>
        </View>

        <AdminSearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search business, plan, method, or reference"
        />
        <AdminPeriodTabs value={period} onChange={setPeriod} />

        <View style={styles.filterHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: filter === "all" }}
            onPress={() => setFilter("all")}
            style={[styles.allChip, filter === "all" && styles.allChipActive]}>
            <Text style={[styles.allChipText, filter === "all" && styles.allChipTextActive]}>
              All payments ({basePayments.length})
            </Text>
          </Pressable>
          <Text style={styles.filterHint}>Tap a card to show that list</Text>
        </View>

        <View style={styles.summaryRow}>
          {(
            [
              { key: "pending", label: "Pending", count: pendingCount, bg: "#FFF5D9", icon: "time-outline" as const, color: "#9A6B00" },
              { key: "approved", label: "Approved", count: approvedCount, bg: "#E7F4EA", icon: "checkmark-circle-outline" as const, color: MavoraColors.success },
              { key: "rejected", label: "Rejected", count: rejectedCount, bg: "#FFF1EF", icon: "close-circle-outline" as const, color: MavoraColors.danger },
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
                  <Ionicons name={card.icon} size={16} color={card.color} />
                </View>
                <Text style={styles.summaryValue}>{card.count}</Text>
                <Text style={[styles.summaryLabel, active && styles.summaryLabelActive]}>
                  {card.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading && payments.length === 0 ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={MavoraColors.admin} />
            <Text style={styles.secondaryText}>Loading payments…</Text>
          </View>
        ) : visiblePayments.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="card-outline" size={30} color={MavoraColors.admin} />
            </View>
            <Text style={styles.emptyTitle}>
              {basePayments.length === 0
                ? payments.length === 0
                  ? "No payments yet"
                  : "No payments in this filter"
                : `No ${filterLabel} payments`}
            </Text>
            <Text style={styles.secondaryText}>
              {payments.length === 0
                ? "Seller subscription payments will appear here."
                : "Try another period, search, or card above."}
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {visiblePayments.map((payment) => {
              const colors = statusColor(payment.status);
              return (
                <Pressable
                  key={payment.id}
                  onPress={() => void openDetails(payment)}
                  style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
                  <View style={styles.cardTop}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{businessInitial(payment.businessName)}</Text>
                    </View>
                    <View style={styles.cardCopy}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {payment.businessName}
                      </Text>
                      <Text style={styles.secondaryText} numberOfLines={1}>
                        {payment.planName ?? "Plan not set"} · {payment.method}
                      </Text>
                    </View>
                    <View style={styles.amountBlock}>
                      <Text style={styles.amount}>{formatPrice(payment.amount)}</Text>
                      <Text style={styles.dateText}>{formatDate(payment.createdAt)}</Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: colors.bg, borderColor: colors.border },
                      ]}>
                      <View style={[styles.statusDot, { backgroundColor: colors.text }]} />
                      <Text style={[styles.statusText, { color: colors.text }]}>
                        {statusLabel(payment.status)}
                      </Text>
                    </View>
                    <View style={styles.viewDetails}>
                      <Text style={styles.viewDetailsText}>View details</Text>
                      <Ionicons name="chevron-forward" size={14} color={MavoraColors.admin} />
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
                  <Text style={styles.avatarText}>
                    {businessInitial(selected.businessName)}
                  </Text>
                </View>
                <View style={styles.modalHeaderCopy}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {selected.businessName}
                  </Text>
                  <Text style={styles.modalSubtitle}>Subscription payment</Text>
                </View>
                <Pressable onPress={closeDetails} style={styles.modalClose}>
                  <Ionicons name="close" size={18} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView
                contentContainerStyle={styles.modalBody}
                showsVerticalScrollIndicator={false}>
                <View style={styles.amountBanner}>
                  <View style={styles.amountBannerCopy}>
                    <Text style={styles.amountBannerLabel}>Amount paid</Text>
                    <Text style={styles.amountBannerValue}>{formatPrice(selected.amount)}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: statusColor(selected.status).bg,
                        borderColor: statusColor(selected.status).border,
                      },
                    ]}>
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: statusColor(selected.status).text },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: statusColor(selected.status).text },
                      ]}>
                      {statusLabel(selected.status)}
                    </Text>
                  </View>
                </View>

                <Text style={styles.sectionLabel}>Payment details</Text>
                <View style={styles.detailCard}>
                  <DetailRow label="Plan" value={selected.planName ?? "Not set"} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Method" value={selected.method} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Reference" value={selected.reference ?? "None"} />
                  <View style={styles.detailDivider} />
                  <DetailRow label="Submitted" value={formatDateTime(selected.createdAt)} />
                  {selected.reviewedAt ? (
                    <>
                      <View style={styles.detailDivider} />
                      <DetailRow label="Reviewed" value={formatDateTime(selected.reviewedAt)} />
                    </>
                  ) : null}
                  {selected.adminNotes ? (
                    <>
                      <View style={styles.detailDivider} />
                      <DetailRow label="Admin notes" value={selected.adminNotes} />
                    </>
                  ) : null}
                </View>

                <Text style={styles.sectionLabel}>Payment receipt</Text>
                {!selected.receiptPath ? (
                  <View style={styles.receiptEmpty}>
                    <Ionicons
                      name="document-outline"
                      size={22}
                      color={MavoraColors.textSecondary}
                    />
                    <Text style={styles.secondaryText}>No receipt was attached.</Text>
                  </View>
                ) : isLoadingReceipt ? (
                  <View style={styles.receiptLoading}>
                    <ActivityIndicator color={MavoraColors.admin} />
                    <Text style={styles.secondaryText}>Loading receipt…</Text>
                  </View>
                ) : receiptError ? (
                  <View style={styles.receiptEmpty}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={22}
                      color={MavoraColors.danger}
                    />
                    <Text style={styles.errorText}>{receiptError}</Text>
                  </View>
                ) : receiptUrl ? (
                  <Image
                    source={{ uri: receiptUrl }}
                    style={styles.receiptImage}
                    resizeMode="contain"
                  />
                ) : null}
              </ScrollView>

              {selected.status === "pending" ? (
                <View style={styles.modalFooter}>
                  <Pressable
                    disabled={busyId === selected.id}
                    onPress={() => void review(selected.id, "reject")}
                    style={({ pressed }) => [
                      styles.rejectButton,
                      pressed && styles.buttonPressed,
                    ]}>
                    <Ionicons name="close" size={16} color={MavoraColors.danger} />
                    <Text style={styles.rejectText}>Reject</Text>
                  </Pressable>
                  <Pressable
                    disabled={busyId === selected.id}
                    onPress={() => void review(selected.id, "approve")}
                    style={({ pressed }) => [
                      styles.approveButton,
                      pressed && styles.buttonPressed,
                    ]}>
                    {busyId === selected.id ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    )}
                    <Text style={styles.approveText}>
                      {busyId === selected.id ? "Working…" : "Approve"}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.modalFooter}>
                  <Pressable onPress={closeDetails} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </Pressable>
                </View>
              )}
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
  intro: {
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 10,
  },
  allChip: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
  },
  allChipActive: { backgroundColor: "#E8EBF5", borderColor: "#B9C1DE" },
  allChipText: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "700" },
  allChipTextActive: { color: MavoraColors.admin, fontWeight: "800" },
  filterHint: { flex: 1, textAlign: "right", color: MavoraColors.textSecondary, fontSize: 10 },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1,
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
  summaryLabelActive: { color: MavoraColors.admin, fontWeight: "800" },
  pressed: { opacity: 0.85 },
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
  list: { gap: 12 },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FFFFFF",
    shadowColor: "#1B1F3B",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.995 }] },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8EBF5",
  },
  avatarText: { color: MavoraColors.admin, fontSize: 16, fontWeight: "800" },
  cardCopy: { flex: 1, minWidth: 0 },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  amountBlock: { alignItems: "flex-end" },
  amount: { color: MavoraColors.admin, fontSize: 15, fontWeight: "800" },
  dateText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 10 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#EFEAE4",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: "800" },
  viewDetails: { flexDirection: "row", alignItems: "center", gap: 2 },
  viewDetailsText: { color: MavoraColors.admin, fontSize: 11, fontWeight: "700" },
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
  amountBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F5F6FC",
    borderWidth: 1,
    borderColor: "#E3E6F4",
    marginBottom: 16,
  },
  amountBannerCopy: { flex: 1 },
  amountBannerLabel: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: "600" },
  amountBannerValue: { marginTop: 3, color: MavoraColors.admin, fontSize: 22, fontWeight: "800" },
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
    marginBottom: 16,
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
  receiptLoading: {
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  receiptEmpty: {
    minHeight: 110,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#FCFBF9",
  },
  receiptImage: {
    width: "100%",
    height: 320,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EFEAE4",
    backgroundColor: "#F7F2ED",
  },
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
  rejectButton: {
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
  rejectText: { color: MavoraColors.danger, fontSize: 13, fontWeight: "800" },
  approveButton: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  approveText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  buttonPressed: { opacity: 0.8 },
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
