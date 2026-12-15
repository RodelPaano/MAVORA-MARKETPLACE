import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { MavoraColors } from "@/constants/theme";
import { AuthController, type MfaFactor } from "@/features/auth/presentation/controllers/auth.controller";
import { useAuthController } from "@/features/auth/presentation/hooks/use-auth-controller";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";

export function AccountSecurityScreen() {
  const controller = useAuthController();
  const auth = useAuth();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [factors, setFactors] = useState<MfaFactor[]>([]);
  const [pendingFactorId, setPendingFactorId] = useState("");
  const [totpSecret, setTotpSecret] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [passwordCurrent, setPasswordCurrent] = useState("");
  const [passwordNew, setPasswordNew] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const verifiedFactors = factors.filter((factor) => factor.status === "verified");

  const refreshFactors = async () => {
    const result = await AuthController.listMfaFactors();
    if (result.success) setFactors(result.factors ?? []);
    else setError(result.error ?? "Unable to load authenticator settings.");
  };

  useEffect(() => {
    let active = true;
    void AuthController.listMfaFactors().then((result) => {
      if (!active) return;
      if (result.success) setFactors(result.factors ?? []);
      else setError(result.error ?? "Unable to load authenticator settings.");
    });
    return () => {
      active = false;
    };
  }, []);

  const resetFeedback = () => {
    setNotice("");
    setError("");
  };

  const onChangePassword = async () => {
    resetFeedback();
    const result = await controller.changePassword({
      currentPassword: passwordCurrent,
      newPassword: passwordNew,
      confirmPassword: passwordConfirm,
    });
    if (!result.success) {
      setError(result.error ?? "Unable to change password.");
      return;
    }
    setPasswordCurrent("");
    setPasswordNew("");
    setPasswordConfirm("");
    setNotice("Password updated.");
  };

  const onChangeEmail = async () => {
    resetFeedback();
    const result = await controller.changeEmail({
      currentPassword: emailCurrentPassword,
      newEmail,
    });
    if (!result.success) {
      setError(result.error ?? "Unable to change email.");
      return;
    }
    setEmailCurrentPassword("");
    setNewEmail("");
    setNotice("Check your inboxes to confirm the email change. Your current email remains active until confirmation.");
  };

  const onEnrollMfa = async () => {
    resetFeedback();
    const result = await controller.enrollTotp();
    if (!result.success || !result.factorId || !result.secret) {
      setError(result.error ?? "Unable to start authenticator setup.");
      return;
    }
    setPendingFactorId(result.factorId);
    setTotpSecret(result.secret);
    setNotice("Save this authenticator key in your authenticator app, then enter its current code.");
  };

  const onVerifyMfa = async () => {
    resetFeedback();
    const factorId = pendingFactorId || verifiedFactors[0]?.id;
    if (!factorId) {
      setError("Set up an authenticator before verifying a code.");
      return;
    }
    const result = await controller.verifyTotp(factorId, totpCode.trim());
    if (!result.success) {
      setError(result.error ?? "The authenticator code could not be verified.");
      return;
    }
    setPendingFactorId("");
    setTotpSecret("");
    setTotpCode("");
    await refreshFactors();
    setNotice(pendingFactorId ? "Authenticator enabled and verified." : "Authenticator challenge verified.");
  };

  const onRemoveMfa = async (factorId: string) => {
    resetFeedback();
    const result = await controller.removeMfaFactor(factorId);
    if (!result.success) {
      setError(result.error ?? "Unable to remove the authenticator.");
      return;
    }
    await refreshFactors();
    setNotice("Authenticator removed.");
  };

  const onDeleteAccount = async () => {
    resetFeedback();
    if (deleteConfirmation !== "DELETE") {
      setError('Type "DELETE" to confirm account deactivation.');
      return;
    }
    const result = await controller.deleteAccount(deletePassword);
    if (!result.success) {
      setError(result.error ?? "Unable to deactivate this account.");
      return;
    }
    setNotice("Your account has been anonymized and access has been disabled.");
    router.replace("/sign-in");
  };

  const onSignOut = async (scope: "local" | "global") => {
    resetFeedback();
    const ok = await auth.signOut(scope);
    if (ok) router.replace("/sign-in");
    else setError(auth.errorMessage ?? "Unable to sign out.");
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        <Text style={styles.brand}>MAVORA</Text>
        <Text style={styles.title}>Account security</Text>
        <Text style={styles.subtitle}>Manage your credentials, authenticator, and active sessions.</Text>
        {notice ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change password</Text>
          <TextInput value={passwordCurrent} onChangeText={setPasswordCurrent} placeholder="Current password" secureTextEntry autoCapitalize="none" style={styles.input} />
          <TextInput value={passwordNew} onChangeText={setPasswordNew} placeholder="New password (12+ characters)" secureTextEntry autoCapitalize="none" style={styles.input} />
          <TextInput value={passwordConfirm} onChangeText={setPasswordConfirm} placeholder="Confirm new password" secureTextEntry autoCapitalize="none" style={styles.input} />
          <ActionButton label="Update password" disabled={controller.isLoading} onPress={() => void onChangePassword()} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change email</Text>
          <Text style={styles.help}>We’ll send confirmation instructions before your new email becomes active.</Text>
          <TextInput value={emailCurrentPassword} onChangeText={setEmailCurrentPassword} placeholder="Current password" secureTextEntry autoCapitalize="none" style={styles.input} />
          <TextInput value={newEmail} onChangeText={setNewEmail} placeholder="New email" autoCapitalize="none" keyboardType="email-address" style={styles.input} />
          <ActionButton label="Request email change" disabled={controller.isLoading} onPress={() => void onChangeEmail()} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Authenticator app (TOTP)</Text>
          <Text style={styles.help}>
            {verifiedFactors.length
              ? "A verified authenticator is linked to this account."
              : "MFA is not enabled. Add an authenticator app and verify its code to finish setup."}
          </Text>
          {!pendingFactorId && !verifiedFactors.length ? (
            <ActionButton label="Set up authenticator" disabled={controller.isLoading} onPress={() => void onEnrollMfa()} />
          ) : null}
          {totpSecret ? (
            <View style={styles.secretBox}>
              <Text style={styles.help}>Manual setup key (keep private):</Text>
              <Text selectable style={styles.secret}>{totpSecret}</Text>
            </View>
          ) : null}
          {pendingFactorId || verifiedFactors.length ? (
            <>
              <TextInput value={totpCode} onChangeText={setTotpCode} placeholder="6-digit authenticator code" keyboardType="number-pad" maxLength={8} style={styles.input} />
              <ActionButton label={pendingFactorId ? "Verify and enable" : "Verify sign-in challenge"} disabled={controller.isLoading} onPress={() => void onVerifyMfa()} />
            </>
          ) : null}
          {verifiedFactors.map((factor) => (
            <Pressable key={factor.id} accessibilityRole="button" onPress={() => void onRemoveMfa(factor.id)} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Remove {factor.friendlyName || "authenticator"}</Text>
            </Pressable>
          ))}
          <Text style={styles.help}>Enrollment alone does not require MFA at sign-in. Project-side MFA enforcement is still required.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sessions</Text>
          <ActionButton label="Sign out this device" disabled={auth.isLoading} onPress={() => void onSignOut("local")} />
          <Pressable accessibilityRole="button" style={styles.secondaryButton} disabled={auth.isLoading} onPress={() => void onSignOut("global")}>
            <Text style={styles.secondaryButtonText}>Sign out all devices</Text>
          </Pressable>
        </View>

        <View style={[styles.section, styles.dangerSection]}>
          <Text style={styles.sectionTitle}>Deactivate account</Text>
          <Text style={styles.help}>
            This requires your current password and recent reauthentication. Your profile will be anonymized and account access disabled. Order, payment, and other legally required records are retained; this does not immediately hard-delete all records.
          </Text>
          <TextInput value={deletePassword} onChangeText={setDeletePassword} placeholder="Current password" secureTextEntry autoCapitalize="none" style={styles.input} />
          <TextInput value={deleteConfirmation} onChangeText={setDeleteConfirmation} placeholder='Type DELETE to confirm' autoCapitalize="characters" style={styles.input} />
          <Pressable accessibilityRole="button" style={[styles.dangerButton, controller.isLoading && styles.disabled]} disabled={controller.isLoading} onPress={() => void onDeleteAccount()}>
            <Text style={styles.buttonText}>{controller.isLoading ? "Please wait..." : "Deactivate account"}</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function ActionButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" style={[styles.button, disabled && styles.disabled]} disabled={disabled} onPress={onPress}>
      <Text style={styles.buttonText}>{disabled ? "Please wait..." : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: MavoraColors.background },
  content: { width: "100%", maxWidth: 680, alignSelf: "center", gap: 14, paddingBottom: 32 },
  brand: { color: MavoraColors.primary, fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "700" },
  subtitle: { color: MavoraColors.textSecondary, marginBottom: 4, lineHeight: 21 },
  section: { gap: 12, padding: 18, borderRadius: 16, backgroundColor: MavoraColors.surface, borderWidth: 1, borderColor: MavoraColors.divider },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 18, fontWeight: "700" },
  help: { color: MavoraColors.textSecondary, lineHeight: 20 },
  input: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, backgroundColor: MavoraColors.surface, color: MavoraColors.textPrimary },
  button: { minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: MavoraColors.primary },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  secondaryButton: { minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: MavoraColors.divider },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontWeight: "700" },
  secretBox: { gap: 6, padding: 12, borderRadius: 10, backgroundColor: MavoraColors.background },
  secret: { color: MavoraColors.textPrimary, fontWeight: "700", letterSpacing: 1 },
  notice: { color: MavoraColors.primary, lineHeight: 20 },
  error: { color: MavoraColors.danger, lineHeight: 20 },
  dangerSection: { borderColor: MavoraColors.danger },
  dangerButton: { minHeight: 48, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: MavoraColors.danger },
  disabled: { opacity: 0.6 },
});
