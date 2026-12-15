import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type TextInputProps,
} from "react-native";

import { MavoraLogo, MavoraMark } from "@/components/brand/mavora-logo";
import { MavoraColors } from "@/constants/theme";

const highlights: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  {
    icon: "storefront-outline",
    title: "Shop nearby stores",
    body: "See real stock from local sellers and order for pickup or delivery.",
  },
  {
    icon: "shield-checkmark-outline",
    title: "One safe account",
    body: "Your orders, messages and addresses stay in one protected place.",
  },
  {
    icon: "sparkles-outline",
    title: "Grow as a seller",
    body: "Open your own shop and manage products, orders and reports.",
  },
];

type AuthShellProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

/**
 * Shared frame for sign in and sign up.
 *
 * Wide screens get a brand panel on the left and the form on the right.
 * Small screens get the logo above the form. The form fades up once.
 */
export function AuthShell({ eyebrow, title, subtitle, children }: AuthShellProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 520,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [entrance]);

  const cardStyle = {
    opacity: entrance,
    transform: [
      {
        translateY: entrance.interpolate({
          inputRange: [0, 1],
          outputRange: [18, 0],
        }),
      },
    ],
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[
        styles.pageContent,
        isWide && styles.pageContentWide,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {isWide ? <BrandPanel /> : null}

      <Animated.View style={[styles.card, isWide && styles.cardWide, cardStyle]}>
        {!isWide ? (
          <View style={styles.mobileBrand}>
            <MavoraLogo size={46} showTagline />
          </View>
        ) : null}

        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>

        <View style={styles.form}>{children}</View>
      </Animated.View>
    </ScrollView>
  );
}

function BrandPanel() {
  return (
    <View style={styles.brandPanel}>
      <View pointerEvents="none" style={styles.brandCircleLarge} />
      <View pointerEvents="none" style={styles.brandCircleSmall} />

      <MavoraLogo size={44} tone="dark" showTagline variant="light" />

      <View style={styles.brandCopy}>
        <Text style={styles.brandTitle}>
          The neighborhood market,{"\n"}
          <Text style={styles.brandTitleAccent}>now on your phone.</Text>
        </Text>
        <Text style={styles.brandBody}>
          MAVORA connects local businesses to the people next door. Order
          everyday goods, talk to the seller and track every step.
        </Text>
      </View>

      <View style={styles.brandList}>
        {highlights.map((item) => (
          <View key={item.title} style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Ionicons name={item.icon} size={16} color="#8FE0BE" />
            </View>
            <View style={styles.brandRowCopy}>
              <Text style={styles.brandRowTitle}>{item.title}</Text>
              <Text style={styles.brandRowBody}>{item.body}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.brandFooter}>
        <MavoraMark size={22} variant="dark" />
        <Text style={styles.brandFooterText}>
          Built for local sellers in the Philippines.
        </Text>
      </View>
    </View>
  );
}

type AuthFieldProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  right?: ReactNode;
};

/** One labelled input with a leading icon and an optional trailing action. */
export function AuthField({
  label,
  icon,
  right,
  onFocus,
  onBlur,
  style,
  ...inputProps
}: AuthFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputWrap, focused && styles.inputWrapFocused]}>
        <Ionicons
          name={icon}
          size={17}
          color={focused ? MavoraColors.primary : "#A9A199"}
        />
        <TextInput
          {...inputProps}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor="#A9A199"
          style={[styles.input, style]}
        />
        {right}
      </View>
    </View>
  );
}

/** Small inline message used for errors, notices and success text. */
export function AuthMessage({
  tone,
  children,
}: {
  tone: "error" | "notice" | "success";
  children: ReactNode;
}) {
  const icon =
    tone === "error"
      ? "alert-circle-outline"
      : tone === "success"
        ? "checkmark-circle-outline"
        : "information-circle-outline";
  const color =
    tone === "error"
      ? MavoraColors.danger
      : tone === "success"
        ? MavoraColors.success
        : MavoraColors.info;

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.message,
        tone === "error" && styles.messageError,
        tone === "success" && styles.messageSuccess,
        tone === "notice" && styles.messageNotice,
      ]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.messageText, { color }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  pageContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 28,
    gap: 28,
  },
  pageContentWide: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 44,
    gap: 44,
  },

  brandPanel: {
    flex: 1,
    maxWidth: 520,
    minHeight: 560,
    justifyContent: "space-between",
    gap: 26,
    padding: 34,
    borderRadius: 30,
    backgroundColor: "#153B32",
    overflow: "hidden",
    ...Platform.select({
      web: { boxShadow: "0px 26px 60px rgba(21, 59, 50, 0.24)" },
      default: {
        shadowColor: "#153B32",
        shadowOpacity: 0.24,
        shadowRadius: 26,
        shadowOffset: { width: 0, height: 16 },
        elevation: 8,
      },
    }),
  },
  brandCircleLarge: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    top: -120,
    right: -110,
    backgroundColor: "rgba(143, 224, 190, 0.10)",
  },
  brandCircleSmall: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    bottom: -70,
    left: -50,
    backgroundColor: "rgba(232, 98, 44, 0.16)",
  },
  brandCopy: { gap: 12 },
  brandTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    lineHeight: 41,
    fontWeight: "900",
    letterSpacing: -1.1,
  },
  brandTitleAccent: { color: "#8FE0BE" },
  brandBody: {
    maxWidth: 420,
    color: "#BBD6CE",
    fontSize: 13.5,
    lineHeight: 21,
  },
  brandList: { gap: 14 },
  brandRow: { flexDirection: "row", alignItems: "flex-start", gap: 11 },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(143, 224, 190, 0.14)",
  },
  brandRowCopy: { flex: 1, gap: 2 },
  brandRowTitle: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "800" },
  brandRowBody: { color: "#9CC4B8", fontSize: 11.5, lineHeight: 17 },
  brandFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.12)",
  },
  brandFooterText: { color: "#9CC4B8", fontSize: 11 },

  card: {
    width: "100%",
    maxWidth: 460,
    alignSelf: "center",
    gap: 6,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#EFE8E1",
    backgroundColor: "#FFFFFF",
    ...Platform.select({
      web: { boxShadow: "0px 18px 44px rgba(70, 55, 40, 0.10)" },
      default: {
        shadowColor: "#463728",
        shadowOpacity: 0.1,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 10 },
        elevation: 4,
      },
    }),
  },
  cardWide: { padding: 32 },
  mobileBrand: { alignItems: "center", marginBottom: 18 },
  eyebrow: {
    color: MavoraColors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    marginTop: 4,
    color: MavoraColors.textPrimary,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 4,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  form: { gap: 14, marginTop: 16 },

  field: { gap: 6 },
  fieldLabel: {
    color: MavoraColors.textPrimary,
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
  inputWrap: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E7E1DA",
    backgroundColor: "#FBFAF8",
  },
  inputWrapFocused: {
    borderColor: MavoraColors.primary,
    backgroundColor: "#FFFFFF",
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 10,
    color: MavoraColors.textPrimary,
    fontSize: 14,
  },

  message: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  messageError: { backgroundColor: "#FFF4F2", borderColor: "#F3C9C4" },
  messageSuccess: { backgroundColor: "#F0F9F3", borderColor: "#CBE8D6" },
  messageNotice: { backgroundColor: "#F1F6FC", borderColor: "#CFE0F2" },
  messageText: { flex: 1, fontSize: 12, lineHeight: 18 },
});
