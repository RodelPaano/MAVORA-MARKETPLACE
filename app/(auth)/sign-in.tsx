import { Ionicons } from "@expo/vector-icons";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";
import { AuthField, AuthMessage, AuthShell } from "@/features/auth/presentation/components/auth-shell";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { AuthController } from "@/features/auth/presentation/controllers/auth.controller";
import {
  getPostAuthDestination,
  getPostAuthHref,
} from "@/core/navigation/post-auth-destination";

const destinationLabels = {
  "/market": "the marketplace",
  "/cart": "your cart",
  "/orders": "your orders",
  "/addresses": "your addresses",
  "/messages": "your messages",
  "/profile": "your profile",
} as const;

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [signInIssue, setSignInIssue] = useState("");
  const router = useRouter();
  const { passwordReset, returnTo } = useLocalSearchParams<{
    passwordReset?: string;
    returnTo?: string | string[];
  }>();
  const postAuthDestination = getPostAuthDestination(returnTo);
  const postAuthHref = getPostAuthHref(returnTo);
  const destinationLabel =
    destinationLabels[postAuthDestination as keyof typeof destinationLabels] ??
    "the staff invite page";
  const auth = useAuth();

  return (
    <AuthShell
      eyebrow="WELCOME BACK"
      title="Sign in to MAVORA"
      subtitle="Your marketplace, orders and messages in one place.">
      {postAuthDestination !== "/market" ? (
        <AuthMessage tone="notice">
          Sign in to continue to {destinationLabel}. You will return there after
          signing in.
        </AuthMessage>
      ) : null}

      {passwordReset === "success" ? (
        <AuthMessage tone="success">
          Password updated. Sign in with your new password.
        </AuthMessage>
      ) : null}

      <AuthField
        label="Email address"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />

      <AuthField
        label="Password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="password"
        textContentType="password"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            onPress={() => setShowPassword((current) => !current)}
            hitSlop={8}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#A9A199"
            />
          </Pressable>
        }
      />

      {submitted && (auth.errorMessage || signInIssue) ? (
        <AuthMessage tone="error">{signInIssue || auth.errorMessage}</AuthMessage>
      ) : null}

      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.primaryButton,
          (pressed || auth.isLoading) && styles.primaryButtonPressed,
        ]}
        disabled={auth.isLoading}
        onPress={async () => {
          setSubmitted(true);
          setSignInIssue("");
          if (await auth.signIn(email.trim(), password)) {
            const assurance = await AuthController.getMfaAssurance();
            if (!assurance.success) {
              await auth.signOut("local");
              setSignInIssue(
                assurance.error ??
                  "Unable to verify your sign-in security level. Please try again.",
              );
            } else if (
              assurance.nextLevel === "aal2" &&
              assurance.currentLevel !== "aal2"
            ) {
              router.replace({
                pathname: "/mfa-challenge",
                params: { returnTo: postAuthDestination },
              });
            } else {
              router.replace(postAuthHref);
            }
          }
        }}>
        <Text style={styles.primaryButtonText}>
          {auth.isLoading ? "Signing in..." : "Sign in"}
        </Text>
        {!auth.isLoading ? (
          <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
        ) : null}
      </Pressable>

      <View style={styles.linkRow}>
        <Link href="/reset-password" style={styles.link}>
          Forgot your password?
        </Link>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>NEW TO MAVORA?</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: "/sign-up",
            params: { returnTo: postAuthDestination },
          })
        }
        style={({ pressed }) => [
          styles.secondaryButton,
          pressed && styles.secondaryButtonPressed,
        ]}>
        <Ionicons
          name="person-add-outline"
          size={17}
          color={MavoraColors.secondary}
        />
        <Text style={styles.secondaryButtonText}>Create a free account</Text>
      </Pressable>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
    borderRadius: 13,
    backgroundColor: MavoraColors.primary,
  },
  primaryButtonPressed: { opacity: 0.85 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  linkRow: { alignItems: "center", paddingVertical: 2 },
  link: { color: MavoraColors.primary, fontSize: 12.5, fontWeight: "700" },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 4,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#EFE8E1" },
  dividerText: {
    color: "#A9A199",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  secondaryButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#DCD4CB",
    backgroundColor: "#FFFFFF",
  },
  secondaryButtonPressed: { opacity: 0.8 },
  secondaryButtonText: {
    color: MavoraColors.secondary,
    fontSize: 13.5,
    fontWeight: "800",
  },
});
