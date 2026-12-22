import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  MarketingFooter,
  MarketingHeader,
  Reveal,
} from "@/features/marketing/presentation/components/marketing-shell";
import { SplashIntro } from "@/features/marketing/presentation/components/splash-intro";

const web = Platform.OS === "web";

type Feature = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  tint: string;
};

const features: Feature[] = [
  {
    icon: "bag-handle-outline",
    title: "Shop from nearby sellers",
    body: "Search local stores, check real stock, and pay with cash on pickup, cash on delivery or GCash.",
    tint: "#FFEDE3",
  },
  {
    icon: "storefront-outline",
    title: "Run the shop from one screen",
    body: "Products, branches, stock, orders, expenses and sales reports stay in one place, on phone or laptop.",
    tint: "#E7F3EE",
  },
  {
    icon: "shield-checkmark-outline",
    title: "One account, clear rules",
    body: "Customers, sellers and admins each get their own workspace. The database checks every action.",
    tint: "#EAF0FB",
  },
];

const steps = [
  {
    title: "Open the marketplace",
    body: "Anyone can look around. No account needed to see the shops and their products.",
  },
  {
    title: "Create a free account",
    body: "You need an account to add to cart and place an order. This keeps sellers and buyers safe.",
  },
  {
    title: "Order, pick up or get it delivered",
    body: "Pick pickup or delivery at checkout. Track the status until the order is complete.",
  },
];

const sellerPoints = [
  "3 business plans with branch, staff and product limits",
  "Walk-in sales and online orders in the same report",
  "Low stock alerts before you run out",
  "Booking and services for salons, clinics and rentals",
];

export default function LandingScreen() {
  const router = useRouter();
  const { user, role, canAccessSeller } = useAuth();
  const showSellerCta = !(user && (role === "admin" || role === "seller" || canAccessSeller));
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 760 && width < 1024;
  const twoColumns = isDesktop || isTablet;
  const [showIntro, setShowIntro] = useState(true);

  const [float] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      document.title = "MAVORA — Local Market Platform";
    }
  }, []);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2600,
          useNativeDriver: web ? false : true,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2600,
          useNativeDriver: web ? false : true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  const floatStyle = {
    transform: [
      {
        translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }),
      },
    ],
  };

  if (showIntro) {
    return <SplashIntro onFinish={() => setShowIntro(false)} />;
  }

  return (
    <View style={styles.page}>
      <MarketingHeader active="Marketplace" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* ---------------------------------------------------------------- hero */}
        <View style={[styles.hero, !twoColumns && styles.heroStacked]}>
          <View style={styles.heroCopy}>
            <Reveal distance={12}>
              <View style={styles.eyebrow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrowText}>LOCAL MARKET PLATFORM</Text>
              </View>
            </Reveal>

            <Reveal delay={90}>
              <Text style={[styles.heroTitle, !twoColumns && styles.heroTitleSmall]}>
                The neighborhood market,{"\n"}
                <Text style={styles.heroTitleAccent}>now on your phone.</Text>
              </Text>
            </Reveal>

            <Reveal delay={170}>
              <Text style={styles.heroBody}>
                MAVORA connects local businesses to the people next door. Order food and
                everyday goods for pickup or delivery, and give small sellers the tools that big
                shops already have.
              </Text>
            </Reveal>

            <Reveal delay={250}>
              <View style={styles.heroActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/market")}
                  style={({ pressed }) => [styles.primaryCta, pressed && styles.pressed]}>
                  <Text style={styles.primaryCtaText}>Browse the marketplace</Text>
                  <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/sign-up")}
                  style={({ pressed }) => [styles.secondaryCta, pressed && styles.pressed]}>
                  <Text style={styles.secondaryCtaText}>Create a free account</Text>
                </Pressable>
              </View>
            </Reveal>

            <Reveal delay={330}>
              <View style={styles.guestNote}>
                <Ionicons name="eye-outline" size={15} color={MavoraColors.secondary} />
                <Text style={styles.guestNoteText}>
                  You can look around without signing up. An account is needed to place an order.
                </Text>
              </View>
            </Reveal>

            <Reveal delay={400}>
              <View style={styles.statRow}>
                {[
                  { value: "Pickup + delivery", label: "two ways to get an order" },
                  { value: "GCash or cash", label: "payment that fits the buyer" },
                  { value: "Phone to laptop", label: "one account, every screen" },
                ].map((stat) => (
                  <View key={stat.value} style={styles.stat}>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{stat.label}</Text>
                  </View>
                ))}
              </View>
            </Reveal>
          </View>

          {/* --------------------------------------------------- product preview */}
          <Reveal delay={200} distance={26}>
            <View style={[styles.previewWrap, !twoColumns && styles.stackFull, !twoColumns && { marginTop: 28 }]}>
              <View style={styles.previewCard}>
                <View style={styles.previewTopRow}>
                  <View style={styles.previewShopRow}>
                    <View style={styles.previewShopIcon}>
                      <Ionicons name="storefront" size={14} color={MavoraColors.primary} />
                    </View>
                    <View>
                      <Text style={styles.previewShopName}>Pizza a Delia&apos;z</Text>
                      <Text style={styles.previewShopMeta}>Seller dashboard</Text>
                    </View>
                  </View>
                  <View style={styles.activePill}>
                    <Text style={styles.activePillText}>ACTIVE</Text>
                  </View>
                </View>

                <Text style={styles.previewSectionLabel}>TODAY</Text>
                <View style={styles.previewGrid}>
                  {[
                    { value: "12", label: "Orders", icon: "receipt-outline" as const },
                    { value: "₱3,480", label: "Sales", icon: "trending-up-outline" as const },
                    { value: "₱820", label: "Expenses", icon: "wallet-outline" as const },
                    { value: "₱2,190", label: "Est. profit", icon: "sparkles-outline" as const },
                  ].map((tile) => (
                    <View key={tile.label} style={styles.previewTile}>
                      <Ionicons name={tile.icon} size={15} color={MavoraColors.secondary} />
                      <Text style={styles.previewTileValue}>{tile.value}</Text>
                      <Text style={styles.previewTileLabel}>{tile.label}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.previewList}>
                  <View style={styles.previewListRow}>
                    <View style={styles.previewBullet} />
                    <Text style={styles.previewListText}>New order · 2x Tahong, 1x Pancit</Text>
                    <Text style={styles.previewListStatus}>Pending</Text>
                  </View>
                  <View style={styles.previewListRow}>
                    <View style={[styles.previewBullet, { backgroundColor: "#9AA7BD" }]} />
                    <Text style={styles.previewListText}>Low stock · Raspberry Pi Pico</Text>
                    <Text style={styles.previewListStatus}>3 left</Text>
                  </View>
                </View>
              </View>

              <Animated.View style={[styles.floatingCard, floatStyle]}>
                <View style={styles.floatingIcon}>
                  <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.floatingTitle}>Order picked up</Text>
                  <Text style={styles.floatingMeta}>Receipt sent to the buyer</Text>
                </View>
              </Animated.View>
            </View>
          </Reveal>
        </View>

        {/* ------------------------------------------------------------ features */}
        <View style={styles.band}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionEyebrow}>ONE MARKET, THREE WORKSPACES</Text>
            <Text style={styles.sectionTitle}>Built for the whole market</Text>
            <Text style={styles.sectionBody}>
              Buyers get a simple shop. Sellers get a real back office. Admins keep the platform
              fair and safe.
            </Text>
          </View>

          <View style={[styles.featureGrid, !twoColumns && styles.gridStacked]}>
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={80 * index}>
                <View style={styles.featureCard}>
                  <View style={[styles.featureIcon, { backgroundColor: feature.tint }]}>
                    <Ionicons
                      name={feature.icon}
                      size={19}
                      color={MavoraColors.textPrimary}
                    />
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureBody}>{feature.body}</Text>
                </View>
              </Reveal>
            ))}
          </View>
        </View>

        {/* ------------------------------------------------------------ how it works */}
        <View style={styles.howSection}>
          <View style={[styles.howCopy, !twoColumns && styles.stackFull]}>
            <Text style={styles.sectionEyebrow}>FOR BUYERS</Text>
            <Text style={styles.sectionTitle}>Look first. Sign up when you order.</Text>
            <Text style={styles.sectionBody}>
              The marketplace is open to everyone. We ask for an account only when you buy, so the
              seller knows who is picking up the order.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/market")}
              style={({ pressed }) => [styles.textLink, pressed && styles.pressed]}>
              <Text style={styles.textLinkText}>Open the marketplace</Text>
              <Ionicons name="arrow-forward" size={15} color={MavoraColors.primary} />
            </Pressable>
          </View>

          <View style={[styles.stepList, !twoColumns && styles.stackFull]}>
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={90 * index}>
                <View style={styles.stepRow}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.stepCopy}>
                    <Text style={styles.stepTitle}>{step.title}</Text>
                    <Text style={styles.stepBody}>{step.body}</Text>
                  </View>
                </View>
              </Reveal>
            ))}
          </View>
        </View>

        {/* --------------------------------------------------------------- sellers */}
        <View style={styles.sellerBand}>
          <View style={[styles.sellerCopy, !twoColumns && styles.stackFull]}>
            <Text style={styles.sellerEyebrow}>FOR LOCAL SELLERS</Text>
            <Text style={styles.sellerTitle}>Your storefront is already waiting.</Text>
            <Text style={styles.sellerBody}>
              Open a shop in minutes. Grow from one branch to many. Every plan starts with a free
              trial, and you pick a plan when the trial ends.
            </Text>

            <View style={styles.sellerList}>
              {sellerPoints.map((point) => (
                <View key={point} style={styles.sellerPoint}>
                  <Ionicons name="checkmark-circle" size={16} color="#8FE0BE" />
                  <Text style={styles.sellerPointText}>{point}</Text>
                </View>
              ))}
            </View>

            {showSellerCta ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/apply-seller")}
                style={({ pressed }) => [styles.sellerCta, pressed && styles.pressed]}>
                <Text style={styles.sellerCtaText}>Apply as a seller</Text>
                <Ionicons name="arrow-forward" size={16} color={MavoraColors.secondary} />
              </Pressable>
            ) : null}
          </View>

          <View style={[styles.sellerPlanCard, !twoColumns && styles.stackFull]}>
            <Text style={styles.planKicker}>PLANS START AT</Text>
            <View style={styles.planPriceRow}>
              <Text style={styles.planPrice}>₱250</Text>
              <Text style={styles.planPeriod}>/ month</Text>
            </View>
            <Text style={styles.planNote}>30-day free trial on every new shop.</Text>
            <View style={styles.planDivider} />
            {["Order management", "Sales reports", "Low stock alerts", "Online orders"].map(
              (item) => (
                <View key={item} style={styles.planRow}>
                  <Ionicons name="checkmark" size={13} color={MavoraColors.secondary} />
                  <Text style={styles.planRowText}>{item}</Text>
                </View>
              ),
            )}
          </View>
        </View>

        {/* ---------------------------------------------------------------- help */}
        <View style={styles.helpStrip}>
          <View style={[styles.helpCard, !twoColumns && styles.stackFull]}>
            <Ionicons name="help-circle-outline" size={22} color={MavoraColors.primary} />
            <Text style={styles.helpTitle}>Questions before you start?</Text>
            <Text style={styles.helpBody}>
              Read the answers about orders, payments, delivery and seller plans.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/faq")}
              style={({ pressed }) => [styles.helpLink, pressed && styles.pressed]}>
              <Text style={styles.helpLinkText}>Visit the help center</Text>
              <Ionicons name="arrow-forward" size={14} color={MavoraColors.textPrimary} />
            </Pressable>
          </View>

          <View style={[styles.helpCard, !twoColumns && styles.stackFull]}>
            <Ionicons name="person-outline" size={22} color={MavoraColors.secondary} />
            <Text style={styles.helpTitle}>Who made MAVORA?</Text>
            <Text style={styles.helpBody}>
              MAVORA is designed and built by one developer in the Philippines.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/about")}
              style={({ pressed }) => [styles.helpLink, pressed && styles.pressed]}>
              <Text style={styles.helpLinkText}>Meet the builder</Text>
              <Ionicons name="arrow-forward" size={14} color={MavoraColors.textPrimary} />
            </Pressable>
          </View>
        </View>

        <MarketingFooter />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  scroll: { flexGrow: 1 },
  stackFull: { flex: 1, flexBasis: "100%", width: "100%", minWidth: 0 },
  pressed: { opacity: 0.75 },

  hero: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 54,
    paddingHorizontal: 28,
    paddingTop: 62,
    paddingBottom: 58,
  },
  heroStacked: { flexDirection: "column", alignItems: "stretch", gap: 8, paddingTop: 40 },
  heroCopy: { flex: 1.15, minWidth: 0 },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 18 },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: MavoraColors.primary,
  },
  eyebrowText: {
    color: MavoraColors.textSecondary,
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 1.6,
  },
  heroTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 54,
    lineHeight: 62,
    fontWeight: "900",
    letterSpacing: -1.8,
  },
  heroTitleSmall: { fontSize: 36, lineHeight: 43, letterSpacing: -1.1 },
  heroTitleAccent: { color: MavoraColors.primary },
  heroBody: {
    marginTop: 20,
    maxWidth: 560,
    color: MavoraColors.textSecondary,
    fontSize: 15.5,
    lineHeight: 25,
  },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 28 },
  primaryCta: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 22,
    borderRadius: 13,
    backgroundColor: MavoraColors.secondary,
  },
  primaryCtaText: { color: "#FFFFFF", fontSize: 14.5, fontWeight: "800" },
  secondaryCta: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#DCD4CB",
    backgroundColor: "#FFFFFF",
  },
  secondaryCtaText: { color: MavoraColors.textPrimary, fontSize: 14.5, fontWeight: "700" },
  guestNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignSelf: "flex-start",
    borderRadius: 10,
    backgroundColor: "#EDF6F2",
  },
  guestNoteText: { flex: 1, color: "#2C5A4A", fontSize: 12, lineHeight: 18 },
  statRow: { flexDirection: "row", flexWrap: "wrap", gap: 26, marginTop: 34 },
  stat: { minWidth: 120 },
  statValue: { color: MavoraColors.textPrimary, fontSize: 13.5, fontWeight: "800" },
  statLabel: { marginTop: 2, color: "#948C84", fontSize: 11.5 },

  previewWrap: { flex: 1, minWidth: 300, position: "relative" },
  previewCard: {
    padding: 20,
    paddingBottom: 34,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#EFE8E1",
    backgroundColor: "#FFFFFF",
    ...Platform.select({
      web: { boxShadow: "0px 26px 60px rgba(70, 55, 40, 0.14)" },
      default: {
        shadowColor: "#463728",
        shadowOpacity: 0.16,
        shadowRadius: 26,
        shadowOffset: { width: 0, height: 18 },
        elevation: 8,
      },
    }),
  },
  previewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  previewShopRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  previewShopIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#FEF0E8",
  },
  previewShopName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  previewShopMeta: { color: "#9A938C", fontSize: 10 },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: "#E6F4EC",
  },
  activePillText: { color: MavoraColors.success, fontSize: 8.5, fontWeight: "900", letterSpacing: 0.6 },
  previewSectionLabel: {
    color: "#A9A199",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  previewGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  previewTile: {
    flexGrow: 1,
    flexBasis: 120,
    gap: 3,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "#FBFAF8",
    borderWidth: 1,
    borderColor: "#F1ECE6",
  },
  previewTileValue: {
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: -0.4,
    marginTop: 4,
  },
  previewTileLabel: { color: "#948C84", fontSize: 10 },
  previewList: { marginTop: 16, gap: 9 },
  previewListRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  previewBullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: MavoraColors.primary,
  },
  previewListText: { flex: 1, color: "#5F5954", fontSize: 11.5 },
  previewListStatus: { color: "#9A938C", fontSize: 10.5, fontWeight: "700" },
  floatingCard: {
    position: "absolute",
    bottom: -18,
    left: -10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFE8E1",
    ...Platform.select({
      web: { boxShadow: "0px 14px 32px rgba(70, 55, 40, 0.16)" },
      default: {
        shadowColor: "#463728",
        shadowOpacity: 0.18,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 8 },
        elevation: 6,
      },
    }),
  },
  floatingIcon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: MavoraColors.success,
  },
  floatingTitle: { color: MavoraColors.textPrimary, fontSize: 11.5, fontWeight: "800" },
  floatingMeta: { color: "#9A938C", fontSize: 10 },

  band: { borderTopWidth: 1, borderTopColor: MavoraColors.divider, paddingVertical: 58 },
  sectionHead: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    paddingHorizontal: 28,
    marginBottom: 30,
  },
  sectionEyebrow: {
    color: MavoraColors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  sectionTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -1,
    lineHeight: 38,
  },
  sectionBody: {
    marginTop: 10,
    maxWidth: 620,
    color: MavoraColors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  featureGrid: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 28,
  },
  gridStacked: { flexDirection: "column" },
  featureCard: {
    flex: 1,
    minHeight: 190,
    padding: 22,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFE8E1",
  },
  featureIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    marginBottom: 16,
  },
  featureTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 15.5,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  featureBody: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 20 },

  howSection: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 44,
    paddingHorizontal: 28,
    paddingVertical: 56,
  },
  howCopy: { flex: 1, minWidth: 280 },
  textLink: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 18 },
  textLinkText: { color: MavoraColors.primary, fontSize: 13.5, fontWeight: "800" },
  stepList: { flex: 1.1, minWidth: 300, gap: 14 },
  stepRow: {
    flexDirection: "row",
    gap: 14,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFE8E1",
  },
  stepNumber: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: "#FDF0E7",
  },
  stepNumberText: { color: MavoraColors.primary, fontSize: 12.5, fontWeight: "900" },
  stepCopy: { flex: 1 },
  stepTitle: { color: MavoraColors.textPrimary, fontSize: 13.5, fontWeight: "800" },
  stepBody: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 12.5, lineHeight: 19 },

  sellerBand: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 34,
    paddingHorizontal: 28,
    paddingVertical: 40,
    marginBottom: 8,
    borderRadius: 26,
    backgroundColor: "#153B32",
  },
  sellerCopy: { flex: 1.3, minWidth: 280 },
  sellerEyebrow: {
    color: "#8FE0BE",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  sellerTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.9,
    lineHeight: 35,
  },
  sellerBody: { marginTop: 12, color: "#BBD6CE", fontSize: 13.5, lineHeight: 21, maxWidth: 520 },
  sellerList: { marginTop: 20, gap: 9 },
  sellerPoint: { flexDirection: "row", alignItems: "center", gap: 9 },
  sellerPointText: { flex: 1, color: "#DCEBE6", fontSize: 12.5, lineHeight: 18 },
  sellerCta: {
    alignSelf: "flex-start",
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 24,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  sellerCtaText: { color: MavoraColors.secondary, fontSize: 13.5, fontWeight: "800" },
  sellerPlanCard: {
    flex: 0.8,
    minWidth: 260,
    padding: 22,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.07)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
  planKicker: { color: "#8FE0BE", fontSize: 9.5, fontWeight: "800", letterSpacing: 1.3 },
  planPriceRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginTop: 10 },
  planPrice: { color: "#FFFFFF", fontSize: 34, fontWeight: "900", letterSpacing: -1.2 },
  planPeriod: { color: "#BBD6CE", fontSize: 12, marginBottom: 7 },
  planNote: { marginTop: 4, color: "#9CC4B8", fontSize: 11.5 },
  planDivider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.13)",
    marginVertical: 16,
  },
  planRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  planRowText: { color: "#DCEBE6", fontSize: 12 },

  helpStrip: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    paddingHorizontal: 28,
    paddingTop: 44,
    paddingBottom: 52,
  },
  helpCard: {
    flex: 1,
    minWidth: 260,
    padding: 22,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EFE8E1",
  },
  helpTitle: { marginTop: 10, color: MavoraColors.textPrimary, fontSize: 14.5, fontWeight: "800" },
  helpBody: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 12.5, lineHeight: 19 },
  helpLink: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 14 },
  helpLinkText: { color: MavoraColors.textPrimary, fontSize: 12.5, fontWeight: "800" },
});
