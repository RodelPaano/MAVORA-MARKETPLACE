import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  fetchRenewalContext,
  fetchRenewalPlans,
  submitRenewalRequest,
  type RenewalContext,
  type RenewalPlan,
} from "@/features/subscription/presentation/controllers/subscription.controller";

const FEATURE_LABELS: Record<string, string> = {
  online_orders: "Online orders",
  pos: "Point of sale",
  booking: "Bookings",
  order_management: "Order management",
  expense_tracking: "Expense tracking",
  sales_reports: "Sales reports",
  inventory_alerts: "Low-stock alerts",
  analytics: "Analytics",
  advanced_analytics: "Advanced analytics",
  multi_branch_reports: "Branch comparison",
  order_notifications: "Order notifications",
  cancellation_notifications: "Cancellation alerts",
  realtime_monitoring: "Real-time monitoring",
  messaging: "Customer chat",
  product_video: "Product videos",
  store_customization: "Store customization",
};

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const formatDate = (value: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
};

export default function SellerRenewScreen() {
  const router = useRouter();
  const [context, setContext] = useState<RenewalContext | null>(null);
  const [plans, setPlans] = useState<RenewalPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [reference, setReference] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const submitInFlightRef = useRef(false);
  const [nowMs, setNowMs] = useState(0);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextContext, nextPlans] = await Promise.all([
        fetchRenewalContext(),
        fetchRenewalPlans(),
      ]);
      setContext(nextContext);
      setPlans(nextPlans);
      setNowMs(Date.now());
      setSelectedPlanId(
        (current) => current ?? nextContext.currentPlanId ?? nextPlans[0]?.id ?? null,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load the plans.");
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

  const pickReceipt = async () => {
    setError(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError("Allow photo access to attach your receipt.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: false,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) setReceipt(result.assets[0]);
    } catch {
      setError("Could not open your photos. Try again.");
    }
  };

  const submit = async () => {
    if (!context) return;
    if (sent) {
      Alert.alert(
        "Payment already sent",
        "Your renewal payment was already sent. Please wait for admin approval and do not send it again.",
      );
      return;
    }
    if (submitInFlightRef.current) {
      Alert.alert(
        "Payment already in progress",
        "Please wait. Do not tap Send payment again.",
      );
      return;
    }
    if (!selectedPlanId) {
      setError("Choose a plan first.");
      return;
    }
    if (!receipt) {
      setError("Attach a photo of your receipt.");
      return;
    }
    submitInFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      await submitRenewalRequest({
        businessId: context.businessId,
        planId: selectedPlanId,
        receiptUri: receipt.uri,
        receiptFileName: receipt.fileName,
        receiptMimeType: receipt.mimeType,
        reference,
      });
      setSent(true);
      setReceipt(null);
      setReference("");
      await load();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to send your payment.";
      setError(message);
      if (/already have a payment|already active|already submitted|renew again|waiting for approval/i.test(message)) {
        Alert.alert("Payment not sent again", message);
      }
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  const selected = plans.find((plan) => plan.id === selectedPlanId) ?? null;
  const pending = context?.pendingPayment ?? null;
  const periodEndTime = context?.currentPeriodEnd
    ? new Date(context.currentPeriodEnd).getTime()
    : null;
  const alreadyActive =
    context?.currentStatus === "active" &&
    periodEndTime !== null &&
    !Number.isNaN(periodEndTime) &&
    periodEndTime > nowMs + 7 * 24 * 60 * 60 * 1000;

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.primary}
        />
      }>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/(seller)/subscription");
        }}
        style={styles.backLink}>
        <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
        <Text style={styles.backLinkText}>Back</Text>
      </Pressable>

      <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
      <Text style={styles.title}>Renew your plan</Text>
      <Text style={styles.intro}>
        Pick a plan, pay by GCash, then send a photo of the receipt. An admin approves it and
        your store takes online orders again.
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {isLoading && !context ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
        </View>
      ) : null}

      {context ? (
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>{context.businessName}</Text>
          <Text style={styles.secondaryText}>
            {context.currentPlanName ?? "No plan yet"}
            {formatDate(context.currentPeriodEnd)
              ? ` · ends ${formatDate(context.currentPeriodEnd)}`
              : ""}
          </Text>
        </View>
      ) : null}

      {sent ? (
        <View style={styles.successCard}>
          <Ionicons name="checkmark-circle" size={18} color={MavoraColors.secondary} />
          <Text style={styles.successText}>
            Payment sent. Wait for the admin to approve it. You get a notification when your plan
            is active.
          </Text>
        </View>
      ) : null}

      {pending ? (
        <View style={styles.pendingCard}>
          <Ionicons name="time-outline" size={18} color="#8C5D00" />
          <Text style={styles.pendingText}>
            {`Waiting for approval: ${pending.planName ?? "plan"} · ${formatPrice(pending.amount)} · sent ${formatDate(pending.createdAt) ?? ""}`}
          </Text>
        </View>
      ) : null}

      {alreadyActive ? (
        <View style={styles.pendingCard}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#8C5D00" />
          <Text style={styles.pendingText}>
            {`Your plan is already active until ${formatDate(context?.currentPeriodEnd ?? null) ?? "its end date"}. You can renew again in the last 7 days before it ends.`}
          </Text>
        </View>
      ) : null}

      {!pending && !alreadyActive && !sent ? (
        <>
          <Text style={styles.sectionTitle}>1. Choose a plan</Text>
          <View style={styles.list}>
            {plans.map((plan) => {
              const isSelected = plan.id === selectedPlanId;
              const isCurrent = plan.id === context?.currentPlanId;
              return (
                <Pressable
                  key={plan.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setSelectedPlanId(plan.id)}
                  style={[styles.planCard, isSelected && styles.planCardSelected]}>
                  <View style={styles.planHeader}>
                    <View style={styles.planCopy}>
                      <Text style={styles.planName}>{plan.name}</Text>
                      <Text style={styles.planPrice}>{formatPrice(plan.monthlyPrice)} / month</Text>
                    </View>
                    <View style={[styles.radio, isSelected && styles.radioOn]}>
                      {isSelected ? (
                        <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                      ) : null}
                    </View>
                  </View>
                  {plan.description ? (
                    <Text style={styles.secondaryText}>{plan.description}</Text>
                  ) : null}
                  <Text style={styles.limitText}>
                    {`Business ${plan.businessLimit ?? "∞"} · Branches ${plan.branchLimit ?? "∞"} · Staff ${plan.staffLimit ?? "∞"} · Products ${plan.productLimit ?? "∞"} · Photos ${plan.productImageLimit ?? "∞"}`}
                  </Text>
                  {plan.features.length ? (
                    <View style={styles.featureList}>
                      {plan.features.map((feature) => (
                        <View key={feature} style={styles.featureRow}>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={MavoraColors.secondary}
                          />
                          <Text style={styles.featureText}>
                            {FEATURE_LABELS[feature] ?? feature.replace(/_/g, " ")}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                  {isCurrent ? <Text style={styles.currentTag}>Your plan now</Text> : null}
                </Pressable>
              );
            })}
            {plans.length === 0 ? (
              <Text style={styles.secondaryText}>No plan is open for sale right now.</Text>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>2. Pay by GCash</Text>
          <View style={styles.card}>
            <Text style={styles.secondaryText}>
              Send {selected ? formatPrice(selected.monthlyPrice) : "the plan price"} to the GCash
              number shown by your admin, then take a photo of the receipt.
            </Text>
            <Text style={styles.fieldLabel}>GCash reference number</Text>
            <TextInput
              value={reference}
              onChangeText={setReference}
              placeholder="For example, 1234567890123"
              placeholderTextColor="#8A817A"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>Receipt photo</Text>
            <Pressable onPress={() => void pickReceipt()} style={styles.uploadBox}>
              {receipt ? (
                <Image source={{ uri: receipt.uri }} style={styles.receiptImage} />
              ) : (
                <>
                  <Ionicons name="camera-outline" size={22} color={MavoraColors.secondary} />
                  <Text style={styles.uploadText}>Attach a photo</Text>
                </>
              )}
            </Pressable>
            {receipt ? (
              <Pressable onPress={() => setReceipt(null)} style={styles.removeLink}>
                <Text style={styles.removeText}>Remove photo</Text>
              </Pressable>
            ) : null}
          </View>

          <Pressable
            disabled={isSubmitting || !selected || !receipt}
            onPress={() => void submit()}
            style={[
              styles.primaryButton,
              (isSubmitting || !selected || !receipt) && styles.buttonDisabled,
            ]}>
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Send payment for approval</Text>
            )}
          </Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#FAF8F5",
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 14,
  },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { marginTop: 3, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: {
    marginTop: 6,
    marginBottom: 16,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  summaryCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  card: {
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 8,
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  list: { gap: 10 },
  planCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  planCardSelected: { borderColor: MavoraColors.secondary, backgroundColor: "#F4FAF6" },
  planHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  planCopy: { flex: 1 },
  planName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  planPrice: { marginTop: 2, color: MavoraColors.secondary, fontSize: 13, fontWeight: "700" },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: MavoraColors.divider,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOn: { backgroundColor: MavoraColors.secondary, borderColor: MavoraColors.secondary },
  limitText: {
    marginTop: 8,
    color: MavoraColors.textPrimary,
    fontSize: 11,
    fontWeight: "600",
  },
  featureList: { marginTop: 8, gap: 5 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  featureText: { color: MavoraColors.textPrimary, fontSize: 12, textTransform: "capitalize" },
  currentTag: { marginTop: 8, color: MavoraColors.secondary, fontSize: 10, fontWeight: "800" },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 4,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  input: {
    minHeight: 42,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: MavoraColors.textPrimary,
    fontSize: 13,
  },
  uploadBox: {
    minHeight: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: MavoraColors.secondary,
    backgroundColor: "#F7FBF8",
    overflow: "hidden",
  },
  uploadText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: "700" },
  receiptImage: { width: "100%", height: 180, borderRadius: 10 },
  removeLink: { alignSelf: "flex-start", paddingVertical: 8 },
  removeText: { color: MavoraColors.danger, fontSize: 11, fontWeight: "700" },
  primaryButton: {
    minHeight: 46,
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  buttonDisabled: { opacity: 0.5 },
  secondaryText: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
  successCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#E7F4EA",
  },
  successText: { flex: 1, color: MavoraColors.secondary, fontSize: 12, lineHeight: 17 },
  pendingCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF4D9",
  },
  pendingText: { flex: 1, color: "#8C5D00", fontSize: 12, lineHeight: 17 },
  errorCard: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { color: MavoraColors.danger, fontSize: 12 },
  loading: { marginTop: 20, alignItems: "center" },
});
