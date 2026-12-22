import { useEffect, useState } from "react";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { AuthController, type MfaFactor } from "@/features/auth/presentation/controllers/auth.controller";
import { useAuthController } from "@/features/auth/presentation/hooks/use-auth-controller";
import {
  getPostAuthDestination,
  getPostAuthHref,
} from "@/core/navigation/post-auth-destination";

export default function MfaChallengeScreen() {
  const [factor, setFactor] = useState<MfaFactor | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("Loading your authenticator...");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const controller = useAuthController();
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const postAuthDestination = getPostAuthDestination(returnTo);
  const postAuthHref = getPostAuthHref(returnTo);

  useEffect(() => {
    let active = true;
    void AuthController.listMfaFactors().then((result) => {
      if (!active) return;
      const currentFactor = result.factors?.find((item) => item.status === "verified");
      setFactor(currentFactor ?? null);
      setMessage(currentFactor
        ? "Enter the current code from your authenticator app."
        : "No verified authenticator is available for this account.");
      if (!result.success) setError(result.error ?? "Unable to load your authenticator.");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const verify = async () => {
    if (!factor) return;
    setError("");
    const result = await controller.verifyTotp(factor.id, code.trim());
    if (!result.success) {
      setError(result.error ?? "The code could not be verified.");
      return;
    }
    router.replace(postAuthHref);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>MAVORA</Text>
        <Text style={styles.title}>Verify your sign-in</Text>
        <Text style={styles.subtitle}>{message}</Text>
        {factor ? (
          <TextInput value={code} onChangeText={setCode} placeholder="Authenticator code" keyboardType="number-pad" maxLength={8} style={styles.input} />
        ) : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        {factor ? (
          <Pressable style={[styles.button, (loading || controller.isLoading) && styles.disabled]} disabled={loading || controller.isLoading} onPress={() => void verify()}>
            <Text style={styles.buttonText}>{controller.isLoading ? "Verifying..." : "Verify code"}</Text>
          </Pressable>
        ) : null}
        <Link href="/sign-in" style={styles.link}>Back to sign in</Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: MavoraColors.background },
  card: { width: "100%", maxWidth: 420, alignSelf: "center", gap: 14, padding: 24, borderRadius: 16, backgroundColor: MavoraColors.surface, borderWidth: 1, borderColor: MavoraColors.divider },
  brand: { color: MavoraColors.primary, fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: MavoraColors.textPrimary, fontSize: 26, fontWeight: "700" },
  subtitle: { color: MavoraColors.textSecondary, lineHeight: 20 },
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, backgroundColor: MavoraColors.surface, color: MavoraColors.textPrimary },
  button: { minHeight: 50, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: MavoraColors.primary },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  link: { color: MavoraColors.primary, fontWeight: "700", textAlign: "center" },
  error: { color: MavoraColors.danger, lineHeight: 20 },
  disabled: { opacity: 0.6 },
});
