import { Ionicons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, View } from "react-native";

import { MavoraColors } from "@/constants/theme";

type MarkVariant = "brand" | "light" | "dark";

type MavoraMarkProps = {
  size?: number;
  variant?: MarkVariant;
};

/**
 * The MAVORA shop mark: a rounded tile with a storefront and a small
 * "open" dot. It is the same mark on every screen and every screen size.
 */
export function MavoraMark({ size = 40, variant = "brand" }: MavoraMarkProps) {
  const background =
    variant === "light"
      ? "#FFFFFF"
      : variant === "dark"
        ? "#153B32"
        : MavoraColors.primary;
  const iconColor =
    variant === "light" ? MavoraColors.primary : "#FFFFFF";
  const dotColor =
    variant === "dark" ? "#F2A57F" : MavoraColors.secondary;
  const ringColor = variant === "light" ? "#FFFFFF" : "#FFFFFF";

  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: size * 0.3,
          backgroundColor: background,
        },
        variant === "brand" && styles.markBrandShadow,
      ]}>
      <Ionicons
        name="storefront"
        size={Math.round(size * 0.5)}
        color={iconColor}
      />
      <View
        style={[
          styles.markDot,
          {
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: size * 0.14,
            backgroundColor: dotColor,
            borderWidth: Math.max(1.5, size * 0.055),
            borderColor: ringColor,
            right: size * 0.1,
            bottom: size * 0.1,
          },
        ]}
      />
    </View>
  );
}

type MavoraWordmarkProps = {
  size?: number;
  tone?: "light" | "dark";
  showTagline?: boolean;
};

/** The "MAVORA" wordmark, with an optional LOCAL MARKETPLACE tagline. */
export function MavoraWordmark({
  size = 20,
  tone = "light",
  showTagline = false,
}: MavoraWordmarkProps) {
  const baseColor = tone === "dark" ? "#FFFFFF" : MavoraColors.textPrimary;
  const accentColor = tone === "dark" ? "#F2A57F" : MavoraColors.primary;

  return (
    <View style={styles.wordmark}>
      <Text
        numberOfLines={1}
        style={[
          styles.wordmarkText,
          { fontSize: size, lineHeight: size * 1.18, color: baseColor },
        ]}>
        MAV<Text style={{ color: accentColor }}>ORA</Text>
      </Text>
      {showTagline ? (
        <Text
          numberOfLines={1}
          style={[
            styles.tagline,
            {
              fontSize: Math.max(7, size * 0.36),
              letterSpacing: Math.max(0.8, size * 0.075),
              color: tone === "dark" ? "#9CC4B8" : MavoraColors.textSecondary,
            },
          ]}>
          LOCAL MARKETPLACE
        </Text>
      ) : null}
    </View>
  );
}

type MavoraLogoProps = {
  size?: number;
  tone?: "light" | "dark";
  showTagline?: boolean;
  variant?: MarkVariant;
};

/** Mark plus wordmark, used in headers, auth screens and the intro. */
export function MavoraLogo({
  size = 38,
  tone = "light",
  showTagline = false,
  variant = "brand",
}: MavoraLogoProps) {
  return (
    <View style={styles.logoRow}>
      <MavoraMark size={size} variant={variant} />
      <MavoraWordmark
        size={Math.round(size * 0.52)}
        tone={tone}
        showTagline={showTagline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: "center",
    justifyContent: "center",
  },
  markBrandShadow: {
    ...Platform.select({
      web: { boxShadow: "0px 6px 16px rgba(232, 98, 44, 0.28)" },
      default: {
        shadowColor: "#E8622C",
        shadowOpacity: 0.28,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
        elevation: 5,
      },
    }),
  },
  markDot: {
    position: "absolute",
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  wordmark: { gap: 1 },
  wordmarkText: { fontWeight: "900", letterSpacing: -0.6 },
  tagline: { fontWeight: "800" },
});
