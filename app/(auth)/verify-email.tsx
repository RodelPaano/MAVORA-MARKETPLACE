import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { AuthController } from "@/features/auth/presentation/controllers/auth.controller";

function firstParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default function VerifyEmailScreen() {
  const params = useLocalSearchParams<{ token_hash?: string | string[]; token?: string | string[]; type?: string | string[] }>();
  const token = firstParam(params.token_hash) ?? firstParam(params.token) ?? "";
  const rawType = firstParam(params.type);
  const type = rawType === "email" || rawType === "email_change" ? rawType : "signup";
  const [status, setStatus] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const router = useRouter();
  const verificationTask = useRef<{
    token: string;
    type: "signup" | "email" | "email_change";
    promise: ReturnType<typeof AuthController.verifyEmail>;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) return () => { active = false; };
    if (!verificationTask.current || verificationTask.current.token !== token || verificationTask.current.type !== type) {
      verificationTask.current = {
        token,
        type,
        promise: AuthController.verifyEmail({ token, type }),
      };
    }
    void verificationTask.current.promise.then((result) => {
      if (!active) return;
      setVerified(result.success);
      setStatus(result.success
        ? "Email verified. You can now sign in."
        : result.error ?? "This verification link is invalid or expired.");
    });
    return () => { active = false; };
  }, [token, type]);

  const message = token
    ? status ?? "Checking your verification link..."
    : "The verification link is missing or incomplete. Request a new email and try again.";
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>MAVORA</Text>
        <Text style={styles.title}>Email verification</Text>
        <Text accessibilityLiveRegion={verified ? "polite" : "assertive"} style={verified ? styles.message : styles.subtitle}>{message}</Text>
        <Pressable style={styles.button} onPress={() => router.replace("/sign-in")}>
          <Text style={styles.buttonText}>Continue to sign in</Text>
        </Pressable>
        {!verified ? <Link href="/sign-up" style={styles.link}>Create a new account</Link> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: MavoraColors.background },
  card: { width: "100%", maxWidth: 420, alignSelf: "center", gap: 16, padding: 24, borderRadius: 16, backgroundColor: MavoraColors.surface, borderWidth: 1, borderColor: MavoraColors.divider },
  brand: { color: MavoraColors.primary, fontSize: 13, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: MavoraColors.textPrimary, fontSize: 26, fontWeight: "700" },
  subtitle: { color: MavoraColors.textSecondary, lineHeight: 20 },
  message: { color: MavoraColors.primary, lineHeight: 20 },
  button: { minHeight: 50, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: MavoraColors.primary },
  buttonText: { color: "#FFFFFF", fontWeight: "700" },
  link: { color: MavoraColors.primary, fontWeight: "700", textAlign: "center" },
});
