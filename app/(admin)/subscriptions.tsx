import { Ionicons } from "@expo/vector-icons";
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
import {
  fetchAdminSubscriptionPayments,
  reviewSubscriptionPayment,
  type AdminSubscriptionPayment,
} from "@/features/admin/presentation/controllers/admin.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
};

export default function AdminSubscriptionsScreen() {
  const [payments, setPayments] = useState<AdminSubscriptionPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setPayments(await fetchAdminSubscriptionPayments());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load subscription payments.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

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

  const pendingCount = payments.filter((payment) => payment.status === "pending").length;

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
      <Text style={styles.title}>Subscriptions</Text>
      <Text style={styles.intro}>
        {pendingCount
          ? `${pendingCount} ${pendingCount === 1 ? "payment is" : "payments are"} waiting for review.`
          : "No subscription payment is waiting for review."}
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && payments.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : payments.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="card-outline" size={32} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No payments yet</Text>
          <Text style={styles.secondaryText}>
            Seller subscription payments will appear here.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {payments.map((payment) => (
            <View key={payment.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>{payment.businessName}</Text>
                  <Text style={styles.secondaryText}>
                    {payment.method} · {formatDate(payment.createdAt)}
                    {payment.reference ? ` · Ref ${payment.reference}` : ""}
                  </Text>
                </View>
                <Text style={styles.amount}>{formatPrice(payment.amount)}</Text>
              </View>

              <View style={styles.statusRow}>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>{payment.status}</Text>
                </View>
                {payment.status === "pending" ? (
                  <View style={styles.actions}>
                    <Pressable
                      disabled={busyId === payment.id}
                      onPress={() => void review(payment.id, "reject")}
                      style={styles.rejectButton}>
                      <Text style={styles.rejectText}>Reject</Text>
                    </Pressable>
                    <Pressable
                      disabled={busyId === payment.id}
                      onPress={() => void review(payment.id, "approve")}
                      style={styles.approveButton}>
                      <Text style={styles.approveText}>
                        {busyId === payment.id ? "Working…" : "Approve"}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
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
  secondaryText: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  amount: { color: MavoraColors.admin, fontSize: 14, fontWeight: "800" },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: "#E8EBF5" },
  statusText: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  actions: { flexDirection: "row", gap: 8 },
  rejectButton: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#F3C9C4",
    backgroundColor: "#FFF1EF",
  },
  rejectText: { color: MavoraColors.danger, fontSize: 11, fontWeight: "700" },
  approveButton: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: MavoraColors.secondary,
  },
  approveText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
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
