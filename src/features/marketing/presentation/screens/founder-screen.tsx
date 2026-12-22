import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import { FOUNDER, SUPPORT_EMAIL } from "@/core/constants/support";
import { MavoraColors } from "@/constants/theme";
import {
  MarketingFooter,
  MarketingHeader,
  Reveal,
} from "@/features/marketing/presentation/components/marketing-shell";

const stack = [
  "TypeScript",
  "React",
  "React Native",
  "Expo",
  "Supabase",
  "PostgreSQL",
  "C#",
  "ASP.NET",
  "PHP",
  "Laravel",
  "Flutter",
  "Firebase",
];

const built = [
  {
    icon: "phone-portrait-outline" as const,
    title: "The customer app",
    body: "Marketplace, store pages, cart, checkout with pickup or delivery, GCash receipts, order tracking and messages.",
  },
  {
    icon: "storefront-outline" as const,
    title: "The seller workspace",
    body: "Products, branches, stock, expenses, sales reports, order handling and the plan renewal flow.",
  },
  {
    icon: "shield-checkmark-outline" as const,
    title: "The admin console",
    body: "Business approvals, seller applications, categories, users, orders and subscription payments.",
  },
  {
    icon: "server-outline" as const,
    title: "The data layer",
    body: "Over 40 tables with row level security, guarded database functions, plan limits and audit logs.",
  },
];

const principles = [
  { title: "Small shops first", body: "Every screen is checked on a budget Android phone before a laptop." },
  { title: "Money stays honest", body: "Prices, totals and stock are always read from the database, never from the app." },
  { title: "Clear words", body: "No jargon in the buttons. A seller should understand a screen without training." },
];

export default function FounderScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const twoColumns = width >= 900;

  return (
    <View style={styles.page}>
      <MarketingHeader active="About" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, !twoColumns && styles.heroStacked]}>
          <Reveal distance={16}>
            <View style={styles.portraitFrame}>
              <Image
                source={require("@/assets/images/founder.webp")}
                style={styles.portrait}
                contentFit="contain"
              />
              <View style={styles.portraitBadge}>
                <Ionicons name="code-slash" size={14} color="#FFFFFF" />
                <Text style={styles.portraitBadgeText}>BUILDER OF MAVORA</Text>
              </View>
            </View>
          </Reveal>

          <View style={[styles.heroCopy, !twoColumns && styles.stackFull]}>
            <Reveal delay={70} distance={12}>
              <Text style={styles.eyebrow}>WHO BUILT THIS APP</Text>
            </Reveal>
            <Reveal delay={130}>
              <Text style={styles.name}>{FOUNDER.name}</Text>
            </Reveal>
            <Reveal delay={190}>
              <Text style={styles.role}>
                {FOUNDER.role} · {FOUNDER.location}
              </Text>
            </Reveal>
            <Reveal delay={250}>
              <Text style={styles.lead}>
                I turn ideas into working applications. MAVORA is my answer to a simple problem:
                local sellers need the same tools as big shops, in a form they can run from a
                phone.
              </Text>
            </Reveal>

            <Reveal delay={310}>
              <View style={styles.heroActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push("/market")}
                  style={({ pressed }) => [styles.primaryCta, pressed && styles.pressed]}>
                  <Text style={styles.primaryCtaText}>See MAVORA in action</Text>
                  <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({ pathname: "/faq", params: { from: "about" } })
                  }
                  style={({ pressed }) => [styles.secondaryCta, pressed && styles.pressed]}>
                  <Text style={styles.secondaryCtaText}>Help center</Text>
                </Pressable>
              </View>
            </Reveal>

            <Reveal delay={370}>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaValue}>1</Text>
                  <Text style={styles.metaLabel}>developer</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaValue}>3</Text>
                  <Text style={styles.metaLabel}>workspaces</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaValue}>40+</Text>
                  <Text style={styles.metaLabel}>database tables</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaValue}>1</Text>
                  <Text style={styles.metaLabel}>local market</Text>
                </View>
              </View>
            </Reveal>
          </View>
        </View>

        <View style={styles.storyBand}>
          <View style={styles.storyInner}>
            <Text style={styles.sectionEyebrow}>THE STORY</Text>
            <Text style={styles.storyTitle}>A market platform built from the inside out.</Text>
            <Text style={styles.storyBody}>
              MAVORA did not start as a design. It started as a list of rules: who can see an
              order, who can change a price, what happens when a trial ends. Those rules became the
              database, and the database became the app.
            </Text>
            <Text style={styles.storyBody}>
              The work covers the whole path: the customer marketplace, the seller dashboard, the
              admin console, the payment and subscription flow, and the security checks behind all
              of them. Every screen is written by hand in TypeScript and React Native, so the same
              app runs on a phone, a tablet and a desktop browser.
            </Text>
            <Text style={styles.signature}>— {FOUNDER.name}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>WHAT IS INSIDE</Text>
          <Text style={styles.sectionTitle}>Built end to end, not piece by piece.</Text>
          <View style={[styles.builtGrid, !twoColumns && styles.gridStacked]}>
            {built.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <View style={styles.builtCard}>
                  <View style={styles.builtIcon}>
                    <Ionicons name={item.icon} size={18} color={MavoraColors.secondary} />
                  </View>
                  <Text style={styles.builtTitle}>{item.title}</Text>
                  <Text style={styles.builtBody}>{item.body}</Text>
                </View>
              </Reveal>
            ))}
          </View>
        </View>

        <View style={styles.stackSection}>
          <Text style={styles.sectionEyebrow}>TECHNOLOGIES I USE</Text>
          <View style={styles.chipWrap}>
            {stack.map((item) => (
              <View key={item} style={styles.techChip}>
                <Text style={styles.techChipText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>HOW I BUILD</Text>
          <View style={styles.principles}>
            {principles.map((item) => (
              <View key={item.title} style={styles.principle}>
                <Text style={styles.principleTitle}>{item.title}</Text>
                <Text style={styles.principleBody}>{item.body}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.contactBand}>
          <View style={[styles.contactCopy, !twoColumns && styles.stackFull]}>
            <Text style={styles.contactTitle}>Need help with MAVORA?</Text>
            <Text style={styles.contactBody}>
              Send a message for bugs, seller questions or feedback on the product.
            </Text>
          </View>
          <View style={styles.contactActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/faq")}
              style={({ pressed }) => [styles.contactPrimary, pressed && styles.pressed]}>
              <Ionicons name="chatbubble-ellipses-outline" size={16} color="#FFFFFF" />
              <Text style={styles.contactPrimaryText}>Contact support</Text>
            </Pressable>
            <Text selectable style={styles.contactEmail}>
              {SUPPORT_EMAIL}
            </Text>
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
    maxWidth: 1120,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 46,
    paddingHorizontal: 24,
    paddingTop: 52,
    paddingBottom: 44,
  },
  heroStacked: { flexDirection: "column", alignItems: "stretch", gap: 26 },
  portraitFrame: {
    width: 150,
    maxWidth: "100%",
    padding: 5,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EDE6DF",
    position: "relative",
  },
  portrait: {
    width: "100%",
    height: 225,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  portraitBadge: {
    position: "absolute",
    bottom: 22,
    left: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: "rgba(33, 29, 25, 0.86)",
  },
  portraitBadgeText: { color: "#FFFFFF", fontSize: 8.5, fontWeight: "800", letterSpacing: 1.1 },
  heroCopy: { flex: 1, minWidth: 280 },
  eyebrow: {
    color: MavoraColors.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.6,
    marginBottom: 12,
  },
  name: {
    color: MavoraColors.textPrimary,
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: -1.6,
    lineHeight: 50,
  },
  role: { marginTop: 8, color: MavoraColors.textSecondary, fontSize: 13.5, fontWeight: "600" },
  lead: {
    marginTop: 18,
    maxWidth: 560,
    color: MavoraColors.textSecondary,
    fontSize: 14.5,
    lineHeight: 23,
  },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 24 },
  primaryCta: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: MavoraColors.secondary,
  },
  primaryCtaText: { color: "#FFFFFF", fontSize: 13.5, fontWeight: "800" },
  secondaryCta: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCD4CB",
    backgroundColor: "#FFFFFF",
  },
  secondaryCtaText: { color: MavoraColors.textPrimary, fontSize: 13.5, fontWeight: "700" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 26, marginTop: 30 },
  metaItem: { minWidth: 78 },
  metaValue: { color: MavoraColors.textPrimary, fontSize: 22, fontWeight: "900", letterSpacing: -0.6 },
  metaLabel: { marginTop: 2, color: "#948C84", fontSize: 11 },

  storyBand: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    paddingVertical: 50,
  },
  storyInner: { width: "100%", maxWidth: 780, alignSelf: "center", paddingHorizontal: 24 },
  sectionEyebrow: {
    color: MavoraColors.primary,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  storyTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.9,
    lineHeight: 34,
  },
  storyBody: {
    marginTop: 14,
    color: MavoraColors.textSecondary,
    fontSize: 14,
    lineHeight: 24,
  },
  signature: {
    marginTop: 18,
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },

  section: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 46,
  },
  sectionTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: -0.8,
    lineHeight: 32,
    marginBottom: 22,
  },
  builtGrid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  gridStacked: { flexDirection: "column" },
  builtCard: {
    flex: 1,
    minWidth: 240,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EDE6DF",
  },
  builtIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#EDF6F2",
    marginBottom: 12,
  },
  builtTitle: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  builtBody: { marginTop: 7, color: MavoraColors.textSecondary, fontSize: 12.5, lineHeight: 19 },

  stackSection: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  techChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6DED6",
  },
  techChipText: { color: "#5F5954", fontSize: 12, fontWeight: "700" },

  principles: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  principle: {
    flex: 1,
    minWidth: 220,
    paddingTop: 14,
    borderTopWidth: 2,
    borderTopColor: MavoraColors.primary,
  },
  principleTitle: { color: MavoraColors.textPrimary, fontSize: 13.5, fontWeight: "800" },
  principleBody: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 12.5, lineHeight: 19 },

  contactBand: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 40,
    paddingHorizontal: 26,
    paddingVertical: 26,
    borderRadius: 20,
    backgroundColor: "#153B32",
  },
  contactCopy: { flex: 1, minWidth: 240 },
  contactTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "900", letterSpacing: -0.6 },
  contactBody: { marginTop: 7, color: "#BBD6CE", fontSize: 13, lineHeight: 20 },
  contactActions: { alignItems: "flex-start", gap: 8 },
  contactPrimary: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  contactPrimaryText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  contactEmail: { color: "#9CC4B8", fontSize: 11.5 },
});
