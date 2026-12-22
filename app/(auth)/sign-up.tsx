import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthController } from "@/features/auth/presentation/controllers/auth.controller";

import { MavoraColors } from "@/constants/theme";
import {
  AuthField,
  AuthMessage,
  AuthShell,
} from "@/features/auth/presentation/components/auth-shell";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  getPostAuthDestination,
  getPostAuthHref,
} from "@/core/navigation/post-auth-destination";

export default function SignUpScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const postAuthDestination = getPostAuthDestination(returnTo);
  const postAuthHref = getPostAuthHref(returnTo);
  const auth = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const clearMessages = () => {
    setFormError(null);
    setVerificationPending(false);
  };

  return (
    <AuthShell
      eyebrow="CREATE YOUR ACCOUNT"
      title="Join MAVORA"
      subtitle="Create your customer account and start shopping locally.">
      <AuthField
        label="Full name"
        icon="person-outline"
        value={fullName}
        onChangeText={(value) => {
          setFullName(value);
          clearMessages();
        }}
        placeholder="Juan Dela Cruz"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />

      <AuthField
        label="Email address"
        icon="mail-outline"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          clearMessages();
        }}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />

      <AuthField
        label="Phone number (optional)"
        icon="call-outline"
        value={phone}
        onChangeText={(value) => {
          setPhone(value);
          clearMessages();
        }}
        placeholder="09XXXXXXXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />

      <AuthField
        label="Password"
        icon="lock-closed-outline"
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          clearMessages();
        }}
        placeholder="At least 12 characters"
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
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

      <View style={styles.hintCard}>
        <Ionicons
          name="shield-checkmark-outline"
          size={16}
          color={MavoraColors.secondary}
        />
        <Text style={styles.hintText}>
          Use a full name of 5-30 characters and a password of at least 12
          characters. If you add a phone number, use 09XXXXXXXXX format.
        </Text>
      </View>

      {submitted && (auth.errorMessage || formError) ? (
        <AuthMessage tone="error">{auth.errorMessage || formError}</AuthMessage>
      ) : null}

      {verificationPending ? (
        <AuthMessage tone="success">
          Account created. Check your email and confirm the address before
          signing in.
        </AuthMessage>
      ) : null}

      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.primaryButton,
          (pressed || isSubmitting) && styles.primaryButtonPressed,
        ]}
        disabled={isSubmitting || verificationPending}
        onPress={async () => {
          if (isSubmitting) return;
          setSubmitted(true);
          setFormError(null);
          setIsSubmitting(true);
          try {
            const result = await auth.signUp({
              email: email.trim(),
              password,
              fullName: fullName.trim(),
              phone: phone.trim() || undefined,
            });
            if (result === "verify-email") {
              setVerificationPending(true);
            } else if (result === "signed-in") {
              router.replace(postAuthHref);
            } else {
              setFormError(
                "Account creation failed. Check the message above and try again.",
              );
            }
          } catch (error) {
            setFormError(
              error instanceof Error
                ? error.message
                : "Account creation failed. Please try again.",
            );
          } finally {
            setIsSubmitting(false);
          }
        }}>
        <Text style={styles.primaryButtonText}>
          {isSubmitting
            ? "Creating account..."
            : verificationPending
              ? "Account created"
              : "Create account"}
        </Text>
        {!isSubmitting && !verificationPending ? (
          <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
        ) : null}
      </Pressable>

      {verificationPending ? (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.replace({
              pathname: "/sign-in",
              params: { returnTo: postAuthDestination },
            })
          }
          style={styles.continueButton}>
          <Text style={styles.link}>Continue to sign in</Text>
          <Ionicons name="arrow-forward" size={14} color={MavoraColors.primary} />
        </Pressable>
      ) : null}

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.googleButton,
          (pressed || isSubmitting) && styles.googleButtonPressed,
        ]}
        disabled={isSubmitting || verificationPending}
        onPress={async () => {
          if (isSubmitting) return;
          setSubmitted(true);
          setFormError(null);
          setIsSubmitting(true);
          try {
            const redirectUrl = Linking.createURL("/");
            const startResult = await AuthController.signInWithGoogle(redirectUrl);
            if (!startResult.success || !startResult.url) {
              setFormError(
                startResult.error ?? "Google sign-in could not be started.",
              );
              return;
            }

            const browserResult = await WebBrowser.openAuthSessionAsync(
              startResult.url,
              redirectUrl,
            );

            if (browserResult.type !== "success" || !browserResult.url) {
              setFormError("Google sign-in was cancelled.");
              return;
            }

            const completeResult =
              await AuthController.completeGoogleSignIn(browserResult.url);
            if (!completeResult.success) {
              setFormError(
                completeResult.error ?? "Google sign-in could not be completed.",
              );
              return;
            }

            const sessionResult = await AuthController.getCurrentSession();
            if (!sessionResult.success || !sessionResult.session) {
              setFormError(
                "Google sign-in completed, but the session could not be loaded.",
              );
              return;
            }

            await auth.refreshProfile();
            router.replace(postAuthHref);
          } catch (error) {
            setFormError(
              error instanceof Error
                ? error.message
                : "Google sign-in failed. Please try again.",
            );
          } finally {
            setIsSubmitting(false);
          }
        }}>
        <Ionicons name="logo-google" size={17} color="#1F1F1F" />
        <Text style={styles.googleButtonText}>Continue with Google</Text>
      </Pressable>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>ALREADY HAVE AN ACCOUNT?</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: "/sign-in",
            params: { returnTo: postAuthDestination },
          })
        }
        style={({ pressed }) => [
          styles.secondaryButton,
          pressed && styles.secondaryButtonPressed,
        ]}>
        <Ionicons name="log-in-outline" size={17} color={MavoraColors.secondary} />
        <Text style={styles.secondaryButtonText}>Sign in instead</Text>
      </Pressable>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  hintCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 11,
    borderRadius: 11,
    backgroundColor: "#F1F8F4",
    borderWidth: 1,
    borderColor: "#D6EADF",
  },
  hintText: {
    flex: 1,
    color: "#3F6B5A",
    fontSize: 11.5,
    lineHeight: 17,
  },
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
  continueButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 6,
  },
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
  googleButton: {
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
  googleButtonPressed: { opacity: 0.8 },
  googleButtonText: {
    color: "#1F1F1F",
    fontSize: 13.5,
    fontWeight: "800",
  },
});
