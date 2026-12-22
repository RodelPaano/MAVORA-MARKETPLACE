import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useEffect, useState, type PropsWithChildren } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraLogo, MavoraMark } from "@/components/brand/mavora-logo";
import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";

const web = Platform.OS === "web";

/** Page parts that fade up once when they enter the screen. */
export function Reveal({
  children,
  delay = 0,
  distance = 18,
}: PropsWithChildren<{ delay?: number; distance?: number }>) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 620,
      delay,
      useNativeDriver: web ? false : true,
    });
    animation.start();
    return () => animation.stop();
  }, [delay, progress]);

  // Only the rise is animated. The text stays readable if animations are off.
  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [distance, 0],
            }),
          },
        ],
      }}>
      {children}
    </Animated.View>
  );
}

const links: { label: string; href: Href }[] = [
  { label: "Marketplace", href: "/market" },
  { label: "Help center", href: "/faq" },
  { label: "About", href: "/about" },
];

export function MarketingHeader({ active }: { active?: string }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 720;

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="MAVORA home"
        onPress={() => router.replace("/")}
        style={styles.brandRow}>
        <MavoraLogo size={32} />
      </Pressable>

      {!isCompact ? (
        <View style={styles.headerLinks}>
          {links.map((link) => (
            <Pressable
              key={link.label}
              accessibilityRole="link"
              onPress={() => router.push(link.href)}
              style={styles.headerLink}>
              <Text
                style={[
                  styles.headerLinkText,
                  active === link.label && styles.headerLinkTextActive,
                ]}>
                {link.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.headerActions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/sign-in")}
          style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]}>
          <Text style={styles.ghostButtonText}>Sign in</Text>
        </Pressable>
        {!isCompact ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/sign-up")}
            style={({ pressed }) => [styles.solidButton, pressed && styles.pressed]}>
            <Text style={styles.solidButtonText}>Create account</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function MarketingFooter() {
  const router = useRouter();
  const { user, role, canAccessSeller } = useAuth();
  const showSellerLink = !(user && (role === "admin" || role === "seller" || canAccessSeller));

  return (
    <View style={styles.footer}>
      <View style={styles.footerTop}>
        <View style={styles.footerBrand}>
          <MavoraMark size={34} />
          <View style={{ gap: 4 }}>
            <Text style={styles.footerBrandName}>MAVORA</Text>
            <Text style={styles.footerTagline}>
              Local market platform for neighborhood businesses.
            </Text>
          </View>
        </View>

        <View style={styles.footerColumns}>
          <View style={styles.footerColumn}>
            <Text style={styles.footerColumnTitle}>SHOP</Text>
            <FooterLink label="Browse marketplace" onPress={() => router.push("/market")} />
            <FooterLink label="Create an account" onPress={() => router.push("/sign-up")} />
            <FooterLink label="Sign in" onPress={() => router.push("/sign-in")} />
          </View>
          <View style={styles.footerColumn}>
            <Text style={styles.footerColumnTitle}>COMPANY</Text>
            <FooterLink label="Help center" onPress={() => router.push("/faq")} />
            <FooterLink label="Who built this" onPress={() => router.push("/about")} />
            {showSellerLink ? (
              <FooterLink label="Become a seller" onPress={() => router.push("/apply-seller")} />
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.footerBottom}>
        <Text style={styles.footerNote}>© {new Date().getFullYear()} MAVORA. Built in the Philippines.</Text>
        <Text style={styles.footerNote}>Empowering local businesses, connecting communities.</Text>
      </View>
    </View>
  );
}

function FooterLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={styles.footerLink}>
      <Text style={styles.footerLinkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: MavoraColors.divider,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: MavoraColors.primary,
  },
  brandName: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  headerLinks: { flex: 1, flexDirection: "row", alignItems: "center", gap: 4 },
  headerLink: { paddingHorizontal: 10, paddingVertical: 8 },
  headerLinkText: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  headerLinkTextActive: { color: MavoraColors.textPrimary, fontWeight: "800" },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  ghostButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  ghostButtonText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "700" },
  solidButton: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: MavoraColors.textPrimary,
  },
  solidButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  pressed: { opacity: 0.72 },

  footer: {
    paddingHorizontal: 22,
    paddingTop: 34,
    paddingBottom: 26,
    borderTopWidth: 1,
    borderTopColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  footerTop: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 26,
  },
  footerBrand: { flexDirection: "row", gap: 12, maxWidth: 340, alignItems: "flex-start" },
  footerBrandName: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "900",
  },
  footerTagline: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  footerColumns: { flexDirection: "row", gap: 54 },
  footerColumn: { gap: 2 },
  footerColumnTitle: {
    marginBottom: 8,
    color: "#9A938C",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  footerLink: { paddingVertical: 5 },
  footerLinkText: { color: MavoraColors.textSecondary, fontSize: 12.5, fontWeight: "600" },
  footerBottom: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 28,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1ECE6",
  },
  footerNote: { color: "#9A938C", fontSize: 11 },
});
