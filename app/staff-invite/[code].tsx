import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  acceptStaffInvitation,
  declineStaffInvitation,
  fetchStaffInvitationPreview,
  type StaffInvitationPreview,
} from "@/features/staff/presentation/controllers/staff.controller";

function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").trim();
}

function statusMessage(preview: StaffInvitationPreview): string | null {
  if (preview.status === "accepted") {
    return "This invite was already accepted.";
  }
  if (preview.status === "declined") {
    return "This invite was declined.";
  }
  if (preview.status === "expired") {
    return "This invite link has expired. Ask the seller for a new link.";
  }
  if (preview.status === "revoked") {
    return "This invite link was cancelled by the seller.";
  }
  return null;
}

export default function StaffInviteScreen() {
  const params = useLocalSearchParams<{ code?: string | string[] }>();
  const token = firstParam(params.code);
  const invitePath = `/staff-invite/${token}`;
  const router = useRouter();
  const { user, canAccessSeller, refreshProfile, signOut } = useAuth();

  const [preview, setPreview] = useState<StaffInvitationPreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setLoadError("This invite link is missing a token.");
      setIsLoading(false);
      return () => {
        active = false;
      };
    }
    fetchStaffInvitationPreview(token)
      .then((result) => {
        if (active) setPreview(result);
      })
      .catch((cause) => {
        if (active) {
          setLoadError(
            cause instanceof Error ? cause.message : "Unable to load this invite.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const refreshPreview = async () => {
    try {
      setPreview(await fetchStaffInvitationPreview(token));
    } catch {
      // Keep the current preview if refresh fails.
    }
  };

  const accept = async () => {
    if (isAccepting || isDeclining || !preview) return;
    setIsAccepting(true);
    setAcceptError(null);
    try {
      await acceptStaffInvitation({ token });
      await refreshProfile();
      setAccepted(true);
    } catch (cause) {
      setAcceptError(
        cause instanceof Error ? cause.message : "Unable to accept this invite.",
      );
      await refreshPreview();
    } finally {
      setIsAccepting(false);
    }
  };

  const decline = async () => {
    if (isAccepting || isDeclining || !preview) return;
    setIsDeclining(true);
    setAcceptError(null);
    try {
      await declineStaffInvitation({ token });
      await refreshPreview();
    } catch (cause) {
      setAcceptError(
        cause instanceof Error ? cause.message : "Unable to decline this invite.",
      );
      await refreshPreview();
    } finally {
      setIsDeclining(false);
    }
  };

  const useAnotherAccount = async () => {
    await signOut("local");
    router.replace({ pathname: "/sign-in", params: { returnTo: invitePath } });
  };

  const blockedMessage = preview ? statusMessage(preview) : null;
  const canAccept =
    Boolean(preview) &&
    preview?.status === "pending" &&
    !blockedMessage &&
    !accepted;
  const branchText = preview?.branches.length
    ? preview.branches.map((branch) => branch.branchName).join(", ")
    : "No branch assigned";
  const isBusy = isAccepting || isDeclining;

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="storefront-outline" size={20} color="#FFFFFF" />
          </View>
          <Text style={styles.brand}>MAVORA STAFF INVITE</Text>
        </View>

        {isLoading ? (
          <View style={styles.centerRow}>
            <ActivityIndicator color={MavoraColors.secondary} />
            <Text style={styles.subtitle}>Checking this invite...</Text>
          </View>
        ) : loadError || !preview ? (
          <>
            <Text style={styles.title}>Invite not available</Text>
            <Text accessibilityRole="alert" style={styles.error}>
              {loadError ?? "This invite link is invalid."}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/")}
              style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Open MAVORA</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.eyebrow}>YOU ARE INVITED TO JOIN</Text>
            <Text style={styles.title}>{preview.businessName}</Text>
            <Text style={styles.subtitle}>
              {preview.invitedName ? `${preview.invitedName}, ` : ""}
              accept this invite to access the seller workspace.
            </Text>

            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Ionicons name="briefcase-outline" size={16} color={MavoraColors.secondary} />
                <Text style={styles.summaryText}>{preview.roleName}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Ionicons name="storefront-outline" size={16} color={MavoraColors.secondary} />
                <Text style={styles.summaryText}>{branchText}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Ionicons name="time-outline" size={16} color={MavoraColors.secondary} />
                <Text style={styles.summaryText}>
                  Expires {new Date(preview.expiresAt).toLocaleDateString()}
                </Text>
              </View>
            </View>

            {preview.message ? (
              <View style={styles.messageBox}>
                <Text style={styles.messageLabel}>Message from the owner</Text>
                <Text style={styles.messageText}>{preview.message}</Text>
              </View>
            ) : null}

            <Text style={styles.hint}>
              This invite is locked to {preview.emailHint ?? "one email address"}. Sign in with that email to accept or decline it.
            </Text>

            {acceptError ? (
              <Text accessibilityRole="alert" style={styles.error}>{acceptError}</Text>
            ) : null}

            {accepted ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={22} color={MavoraColors.secondary} />
                <View style={styles.successCopy}>
                  <Text style={styles.successTitle}>Invite accepted</Text>
                  <Text style={styles.successText}>
                    You now have access to {preview.businessName}.
                  </Text>
                </View>
              </View>
            ) : blockedMessage ? (
              <Text style={styles.notice}>{blockedMessage}</Text>
            ) : null}

            {accepted || (preview.status === "accepted" && canAccessSeller) ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.replace("/(seller)/seller-dashboard")}
                style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Open seller dashboard</Text>
              </Pressable>
            ) : null}

            {canAccept && !user ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/sign-in",
                      params: { returnTo: invitePath },
                    })
                  }
                  style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Sign in to accept</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: "/sign-up",
                      params: { returnTo: invitePath },
                    })
                  }
                  style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Create a free account</Text>
                </Pressable>
              </>
            ) : null}

            {canAccept && user ? (
              <>
                <Text style={styles.accountLine}>
                  Signed in as {user.email ?? "your account"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => void accept()}
                  style={[styles.primaryButton, isBusy && styles.disabledButton]}>
                  <Text style={styles.primaryButtonText}>
                    {isAccepting ? "Accepting..." : "Accept invite"}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={isBusy}
                  onPress={() => void decline()}
                  style={[styles.secondaryButton, isBusy && styles.disabledButton]}>
                  <Text style={styles.secondaryButtonText}>
                    {isDeclining ? "Declining..." : "Decline invite"}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void useAnotherAccount()}
                  style={styles.linkButton}>
                  <Text style={styles.linkButtonText}>Use a different account</Text>
                </Pressable>
              </>
            ) : null}

            {!user && !canAccept ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: "/sign-in",
                    params: { returnTo: invitePath },
                  })
                }
                style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Sign in</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace("/")}
              style={styles.linkButton}>
              <Text style={styles.linkButtonText}>Back to MAVORA</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  pageContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 480,
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 18 },
  brandMark: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: MavoraColors.primary,
  },
  brand: { color: MavoraColors.primary, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  eyebrow: { color: MavoraColors.secondary, fontSize: 10, fontWeight: "800", letterSpacing: 1, marginBottom: 5 },
  title: { color: MavoraColors.textPrimary, fontSize: 24, fontWeight: "800" },
  subtitle: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  centerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  summary: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    gap: 9,
    backgroundColor: "#F7F4F0",
  },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryText: { flex: 1, color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "600" },
  messageBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FCFBF9",
  },
  messageLabel: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "800", letterSpacing: 0.4 },
  messageText: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 12, lineHeight: 18 },
  hint: { marginTop: 12, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  accountLine: { marginTop: 14, color: MavoraColors.textSecondary, fontSize: 11 },
  primaryButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  secondaryButton: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonText: { color: MavoraColors.secondary, fontSize: 13, fontWeight: "800" },
  linkButton: { alignItems: "center", paddingVertical: 11, marginTop: 4 },
  linkButtonText: { color: MavoraColors.primary, fontSize: 12, fontWeight: "700" },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#EAF3EE",
  },
  successCopy: { flex: 1 },
  successTitle: { color: MavoraColors.secondary, fontSize: 13, fontWeight: "800" },
  successText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  notice: { marginTop: 12, color: MavoraColors.warning, fontSize: 12, lineHeight: 17 },
  error: { marginTop: 12, color: MavoraColors.danger, fontSize: 12, lineHeight: 17 },
  disabledButton: { opacity: 0.6 },
});
