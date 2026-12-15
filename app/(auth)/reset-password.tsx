import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuthController } from "@/features/auth/presentation/hooks/use-auth-controller";

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ token_hash?: string | string[]; token?: string | string[] }>();
  const token = firstParam(params.token_hash) ?? firstParam(params.token) ?? "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const auth = useAuthController();
  const router = useRouter();

  const submit = async () => {
    setError("");
    setMessage("");
    if (token) {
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
      return;
    }

    const result = await auth.requestPasswordReset({ email: email.trim() });
    if (!result.success) {
      setError(result.error ?? "Unable to request a password reset.");
      return;
    }
    setMessage("If an account exists for that email, password reset instructions will be sent.");
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>MAVORA</Text>
        <Text style={styles.title}>{token ? "Choose a new password" : "Reset your password"}</Text>
        <Text style={styles.subtitle}>
          {token
            ? "Enter a new password to finish recovering your account."
            : "Enter your email and we’ll send password reset instructions if an account exists."}
        </Text>
        {token ? (
          <>
            <TextInput value={password} onChangeText={setPassword} placeholder="New password" secureTextEntry autoCapitalize="none" style={styles.input} />
            <TextInput value={confirmPassword} onChangeText={setConfirmPassword} placeholder="Confirm new password" secureTextEntry autoCapitalize="none" style={styles.input} />
          </>
        ) : (
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" keyboardType="email-address" style={styles.input} />
        )}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
        <Pressable style={styles.button} disabled={auth.isLoading} onPress={() => void submit()}>
          <Text style={styles.buttonText}>{auth.isLoading ? "Please wait..." : token ? "Update password" : "Send instructions"}</Text>
        </Pressable>
        {!token ? (
          <Text style={styles.footer}>Remembered your password? <Link href="/sign-in" style={styles.link}>Sign in</Link></Text>
        ) : null}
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
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, backgroundColor: MavoraColors.surface, color: MavoraColors.textPrimary },
  button: { minHeight: 50, justifyContent: "center", alignItems: "center", marginTop: 4, borderRadius: 12, backgroundColor: MavoraColors.primary },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  footer: { color: MavoraColors.textSecondary, textAlign: "center", marginTop: 8 },
  link: { color: MavoraColors.primary, fontWeight: "700" },
  error: { color: MavoraColors.danger, lineHeight: 20 },
  message: { color: MavoraColors.primary, lineHeight: 20 },
});
