import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuthController } from "@/features/auth/presentation/hooks/use-auth-controller";

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

type ResetMethod = "email" | "phone";

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token_hash?: string | string[]; token?: string | string[] }>();
  const token = firstParam(params.token_hash) ?? firstParam(params.token) ?? "";
  const [method, setMethod] = useState<ResetMethod>("email");
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const auth = useAuthController();
  const router = useRouter();

  const submitRequest = async () => {
    setError("");
    setMessage("");
    const trimmed = contact.trim();
    const command =
      method === "email" ? { email: trimmed } : { phone: trimmed };

    const result = await auth.requestPasswordReset(command);
    if (!result.success) {
      setError(result.error ?? "Unable to request a password reset.");
      return;
    }

    setSent(true);
    setMessage(
      method === "email"
        ? "If an account exists for that email, a reset code was sent."
        : "If an account exists for that phone number, a reset code was sent.",
    );
  };

  const submitReset = async () => {
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const command =
      method === "email"
        ? { token: code.trim(), password, email: contact.trim() }
        : { token: code.trim(), password, phone: contact.trim() };

    const result = await auth.confirmPasswordReset(command);
    if (!result.success) {
      setError(result.error ?? "Unable to reset your password.");
      return;
    }

    router.replace({ pathname: "/sign-in", params: { passwordReset: "success" } });
  };

  const submitLegacy = async () => {
    setError("");
    setMessage("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = await auth.confirmPasswordReset({ token, password });
    if (!result.success) {
      setError(result.error ?? "Unable to reset your password.");
      return;
    }

    router.replace({ pathname: "/sign-in", params: { passwordReset: "success" } });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>MAVORA</Text>
        <Text style={styles.title}>
          {token
            ? "Choose a new password"
            : sent
              ? "Enter your reset code"
              : "Reset your password"}
        </Text>
        <Text style={styles.subtitle}>
          {token
            ? "Enter a new password to finish recovering your account."
            : sent
              ? "Enter the code you received and your new password."
              : "Choose email or phone and we will send a reset code if an account exists."}
        </Text>

        {!token && !sent ? (
          <>
            <View style={styles.methodRow}>
              <Pressable
                accessibilityRole="button"
                style={[
                  styles.methodButton,
                  method === "email" && styles.methodButtonActive,
                ]}
                onPress={() => setMethod("email")}>
                <Text
                  style={[
                    styles.methodText,
                    method === "email" && styles.methodTextActive,
                  ]}>
                  Email
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={[
                  styles.methodButton,
                  method === "phone" && styles.methodButtonActive,
                ]}
                onPress={() => setMethod("phone")}>
                <Text
                  style={[
                    styles.methodText,
                    method === "phone" && styles.methodTextActive,
                  ]}>
                  Phone
                </Text>
              </Pressable>
            </View>

            <TextInput
              value={contact}
              onChangeText={setContact}
              placeholder={method === "email" ? "Email" : "09XXXXXXXXX"}
              autoCapitalize="none"
              keyboardType={method === "email" ? "email-address" : "phone-pad"}
              style={styles.input}
            />
          </>
        ) : null}

        {!token && sent ? (
          <>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="Reset code"
              autoCapitalize="none"
              keyboardType="number-pad"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="New password"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
          </>
        ) : null}

        {token ? (
          <>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="New password"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              secureTextEntry
              autoCapitalize="none"
              style={styles.input}
            />
          </>
        ) : null}

        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}

        {!token && !sent ? (
          <Pressable
            style={styles.button}
            disabled={auth.isLoading}
            onPress={() => void submitRequest()}>
            <Text style={styles.buttonText}>
              {auth.isLoading ? "Please wait..." : "Send code"}
            </Text>
          </Pressable>
        ) : null}

        {!token && sent ? (
          <Pressable
            style={styles.button}
            disabled={auth.isLoading}
            onPress={() => void submitReset()}>
            <Text style={styles.buttonText}>
              {auth.isLoading ? "Please wait..." : "Reset password"}
            </Text>
          </Pressable>
        ) : null}

        {token ? (
          <Pressable
            style={styles.button}
            disabled={auth.isLoading}
            onPress={() => void submitLegacy()}>
            <Text style={styles.buttonText}>
              {auth.isLoading ? "Please wait..." : "Update password"}
            </Text>
          </Pressable>
        ) : null}

        {!token && sent ? (
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              setSent(false);
              setCode("");
              setPassword("");
              setConfirmPassword("");
              setMessage("");
              setError("");
            }}>
            <Text style={styles.secondaryText}>Use a different contact</Text>
          </Pressable>
        ) : null}

        <Text style={styles.footer}>
          Remembered your password? <Link href="/sign-in" style={styles.link}>Sign in</Link>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: MavoraColors.background },
  card: { width: "100%", maxWidth: 420, alignSelf: "center", gap: 14, padding: 24, borderRadius: 16, backgroundColor: MavoraColors.surface, borderWidth: 1, borderColor: MavoraColors.divider },
  brand: { color: MavoraColors.primary, fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: MavoraColors.textPrimary, fontSize: 26, fontWeight: "700", marginTop: 10 },
  subtitle: { color: MavoraColors.textSecondary, marginBottom: 10, lineHeight: 20 },
  methodRow: { flexDirection: "row", gap: 10 },
  methodButton: { flex: 1, minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: MavoraColors.surface },
  methodButtonActive: { borderColor: MavoraColors.primary, backgroundColor: "#F1F8F4" },
  methodText: { color: MavoraColors.textSecondary, fontWeight: "700" },
  methodTextActive: { color: MavoraColors.primary },
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, backgroundColor: MavoraColors.surface, color: MavoraColors.textPrimary },
  button: { minHeight: 50, justifyContent: "center", alignItems: "center", marginTop: 4, borderRadius: 12, backgroundColor: MavoraColors.primary },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  secondaryButton: { minHeight: 44, justifyContent: "center", alignItems: "center", borderRadius: 12, borderWidth: 1, borderColor: MavoraColors.divider },
  secondaryText: { color: MavoraColors.textPrimary, fontWeight: "700" },
  footer: { color: MavoraColors.textSecondary, textAlign: "center", marginTop: 8 },
  link: { color: MavoraColors.primary, fontWeight: "700" },
  error: { color: MavoraColors.danger, lineHeight: 20 },
  message: { color: MavoraColors.primary, lineHeight: 20 },
});
