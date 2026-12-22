import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
  fetchMySellerApplications,
  submitSellerApplication,
  type SellerApplication,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";

const statusColor = (status: SellerApplication["status"]) => {
  if (status === "approved") return { backgroundColor: "#E7F4EA", color: MavoraColors.secondary };
  if (status === "rejected") return { backgroundColor: "#FFF1EF", color: MavoraColors.danger };
  return { backgroundColor: "#FFF2D8", color: "#8C5D00" };
};

export default function ApplySellerScreen() {
  const router = useRouter();
  const { user, session, role, canAccessSeller } = useAuth();
  const isAdmin = role === "admin";
  const isAlreadySeller = !isAdmin && (role === "seller" || canAccessSeller);
  const submitInFlightRef = useRef(false);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [description, setDescription] = useState("");
  const [contactNumber, setContactNumber] = useState("");

  useEffect(() => {
    if (isAdmin) router.replace("/admin-dashboard");
    else if (isAlreadySeller) router.replace("/seller-dashboard");
  }, [isAdmin, isAlreadySeller, router]);

  const load = useCallback(async () => {
    if (!session || isAdmin || isAlreadySeller) {
      setApplications([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      setApplications(await fetchMySellerApplications());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your applications.");
    } finally {
      setIsLoading(false);
    }
  }, [session, isAdmin, isAlreadySeller]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const pending = applications.find((application) => application.status === "pending");
  const latest = applications[0] ?? null;

  const submit = async () => {
    if (!user?.id) {
      router.push("/sign-in");
      return;
    }
    if (isAlreadySeller) {
      Alert.alert(
        "Seller account already exists",
        "You already have a seller account. You can add branches from your seller workspace, but you cannot apply again for another business type.",
      );
      return;
    }
    if (pending) {
      Alert.alert(
        "Application already pending",
        "You already have one application in review. Wait for the decision before you send another.",
      );
      return;
    }
    if (submitInFlightRef.current) {
      Alert.alert(
        "Application already in progress",
        "Please wait. Do not tap Send application again.",
      );
      return;
    }
    if (businessName.trim().length < 2) {
      Alert.alert("Check your application", "Enter your business name.");
      return;
    }
    if (!businessType.trim()) {
      Alert.alert("Check your application", "Enter your business type.");
      return;
    }
    if (!contactNumber.trim()) {
      Alert.alert("Check your application", "Enter your contact number.");
      return;
    }

    submitInFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    try {
      await submitSellerApplication(user.id, {
        businessName,
        businessType,
        description,
        contactNumber,
      });
      setBusinessName("");
      setBusinessType("");
      setDescription("");
      setContactNumber("");
      Alert.alert(
        "Application sent",
        "Wait for the team to review your application.",
      );
      await load();
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Unable to send your application.";
      setError(message);
      if (/already|pending|too many|seller account/i.test(message)) {
        Alert.alert("Application not sent", message);
      }
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (isAdmin || isAlreadySeller) {
    return (
      <View style={styles.redirecting}>
        <ActivityIndicator size="large" color={MavoraColors.primary} />
        <Text style={styles.secondaryText}>Opening your workspace…</Text>
      </View>
    );
  }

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
          else router.replace("/market");
        }}
        style={styles.backLink}>
        <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
        <Text style={styles.backLinkText}>Back</Text>
      </Pressable>

      <Text style={styles.eyebrow}>SELL ON MAVORA</Text>
      <Text style={styles.title}>Become a seller</Text>
      <Text style={styles.intro}>
        Tell us about your business. Our team reviews every application before your store
        goes live.
      </Text>

      {error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {latest ? (
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.cardTitle}>{latest.businessName}</Text>
            <View style={[styles.statusPill, { backgroundColor: statusColor(latest.status).backgroundColor }]}>
              <Text style={[styles.statusText, { color: statusColor(latest.status).color }]}>
                {latest.status}
              </Text>
            </View>
          </View>
          {latest.adminNotes ? (
            <Text style={styles.secondaryText}>Note from the team: {latest.adminNotes}</Text>
          ) : null}
          {latest.status === "pending" ? (
            <Text style={styles.secondaryText}>
              You will get a notification when the review is done.
            </Text>
          ) : null}
        </View>
      ) : null}

      {isAlreadySeller ? (
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>You already have a seller account</Text>
          <Text style={styles.secondaryText}>
            One account can manage one business type. You cannot send another seller
            application for a different business type. You can add branches in your
            seller workspace instead.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/seller-dashboard")}
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Open seller workspace</Text>
          </Pressable>
        </View>
      ) : pending ? (
        <Text style={styles.secondaryText}>
          You already have one application in review. Wait for that decision before you send
          another.
        </Text>
      ) : (
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>Application details</Text>
          <Text style={styles.fieldLabel}>Business name</Text>
          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="For example, Rodel's Sari-sari Store"
            placeholderTextColor="#8A817A"
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Business type</Text>
          <TextInput
            value={businessType}
            onChangeText={setBusinessType}
            placeholder="Grocery, food, hardware…"
            placeholderTextColor="#8A817A"
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>What do you sell?</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Short description of your products"
            placeholderTextColor="#8A817A"
            multiline
            style={[styles.input, styles.textArea]}
          />
          <Text style={styles.fieldLabel}>Contact number</Text>
          <TextInput
            value={contactNumber}
            onChangeText={setContactNumber}
            placeholder="09XXXXXXXXX"
            placeholderTextColor="#8A817A"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <Pressable
            disabled={isSubmitting}
            onPress={() => void submit()}
            style={[styles.primaryButton, isSubmitting && styles.buttonDisabled]}>
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {user ? "Send application" : "Sign in to apply"}
              </Text>
            )}
          </Pressable>
          <Text style={styles.secondaryText}>
            Applications are usually reviewed within one to two working days.
          </Text>
        </View>
      )}

      {isLoading && applications.length === 0 ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={MavoraColors.primary} />
        </View>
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
    paddingBottom: 40,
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
  statusCard: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  statusHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  formCard: {
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  cardTitle: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "800" },
  fieldLabel: {
    marginTop: 11,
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
  textArea: { minHeight: 80, paddingTop: 10, textAlignVertical: "top" },
  primaryButton: {
    minHeight: 46,
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  buttonDisabled: { opacity: 0.6 },
  secondaryText: { marginTop: 9, color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17 },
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
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
  loading: { marginTop: 16, alignItems: "center" },
  redirecting: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 24,
    backgroundColor: "#FAF8F5",
  },
});
