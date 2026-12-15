import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraColors } from "@/constants/theme";
import {
  CHART_COLORS,
  DonutChart,
} from "@/features/shared/presentation/components/charts/donut-chart";
import {
  fetchAdminApplications,
  fetchAdminBusinesses,
  fetchAdminOrders,
  fetchAdminSubscriptionPayments,
  fetchPlatformSummary,
  type AdminApplication,
  type AdminBusiness,
  type AdminOrder,
  type AdminSubscriptionPayment,
  type PlatformSummary,
} from "@/features/admin/presentation/controllers/admin.controller";

const formatPrice = (value: number) =>
  value.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

type ManagementCard = {
  href: Href;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: "admin" | "secondary" | "info" | "warning";
};

const MANAGEMENT_CARDS: ManagementCard[] = [
  {
    href: "/businesses",
    label: "Businesses",
    description: "Approve, suspend or review stores",
    icon: "storefront-outline",
    tone: "admin",
  },
  {
    href: "/applications",
    label: "Applications",
    description: "Seller requests waiting for review",
    icon: "document-text-outline",
    tone: "info",
  },
  {
    href: "/admin-orders",
    label: "Orders",
    description: "Monitor orders across the platform",
    icon: "receipt-outline",
    tone: "secondary",
  },
  {
    href: "/subscriptions",
    label: "Subscriptions",
    description: "Review seller subscription payments",
    icon: "card-outline",
    tone: "warning",
  },
  {
    href: "/categories",
    label: "Categories",
    description: "Manage marketplace categories",
    icon: "pricetags-outline",
    tone: "admin",
  },
  {
    href: "/users",
    label: "Users",
    description: "Accounts, roles and suspension",
    icon: "people-outline",
    tone: "info",
  },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;
  const actionColumns = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
  const actionBasis =
    actionColumns === 3 ? "31.5%" : actionColumns === 2 ? "48.5%" : "100%";

  const [summary, setSummary] = useState<PlatformSummary | null>(null);
  const [applications, setApplications] = useState<AdminApplication[]>([]);
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [payments, setPayments] = useState<AdminSubscriptionPayment[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 29);
      const [nextSummary, nextApplications, nextBusinesses, nextPayments, nextOrders] =
        await Promise.all([
          fetchPlatformSummary(isoDate(start), isoDate(end)),
          fetchAdminApplications(),
          fetchAdminBusinesses(),
          fetchAdminSubscriptionPayments(),
          fetchAdminOrders(),
        ]);
      setSummary(nextSummary);
      setApplications(nextApplications);
      setBusinesses(nextBusinesses);
      setPayments(nextPayments);
      setOrders(nextOrders);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load platform numbers.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pendingApplications = useMemo(
    () => applications.filter((item) => item.status === "pending").length,
    [applications],
  );
  const pendingPayments = useMemo(
    () => payments.filter((item) => item.status === "pending").length,
    [payments],
  );
  const pendingBusinesses = useMemo(
    () => businesses.filter((item) => item.status === "pending_approval").length,
    [businesses],
  );
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => void load()}
          tintColor={MavoraColors.admin}
        />
      }>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>ADMIN CONSOLE</Text>
          <Text style={styles.title}>Platform overview</Text>
          <Text style={styles.intro}>
            Last 30 days across every business on MAVORA.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Refresh dashboard"
          onPress={() => void load()}
          style={styles.refreshButton}>
          <Ionicons name="refresh" size={18} color={MavoraColors.admin} />
        </Pressable>
      </View>

      {error ? (
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={18} color={MavoraColors.danger} />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void load()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && !summary ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
          <Text style={styles.secondaryText}>Loading numbers…</Text>
        </View>
      ) : summary ? (
        <>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { flexBasis: isCompact ? "100%" : "48%" }]}>
              <View style={[styles.statIcon, styles.adminIcon]}>
                <Ionicons name="cash-outline" size={18} color={MavoraColors.admin} />
              </View>
              <Text style={styles.statValue}>{formatPrice(summary.subscriptionRevenue)}</Text>
              <Text style={styles.statLabel}>Subscription revenue</Text>
              <Text style={styles.statDetail}>Collected in the last 30 days</Text>
            </View>
            <View style={[styles.statCard, { flexBasis: isCompact ? "100%" : "48%" }]}>
              <View style={[styles.statIcon, styles.warningIcon]}>
                <Ionicons name="time-outline" size={18} color={MavoraColors.warning} />
              </View>
              <Text style={styles.statValue}>{formatPrice(summary.pendingPayments)}</Text>
              <Text style={styles.statLabel}>Pending payments</Text>
              <Text style={styles.statDetail}>Awaiting admin review</Text>
            </View>
            <View style={[styles.statCard, { flexBasis: isCompact ? "100%" : "48%" }]}>
              <View style={[styles.statIcon, styles.secondaryIcon]}>
                <Ionicons name="receipt-outline" size={18} color={MavoraColors.secondary} />
              </View>
              <Text style={styles.statValue}>{formatPrice(summary.orderRevenue)}</Text>
              <Text style={styles.statLabel}>Order revenue</Text>
              <Text style={styles.statDetail}>{summary.totalOrders} orders placed</Text>
            </View>
            <View style={[styles.statCard, { flexBasis: isCompact ? "100%" : "48%" }]}>
              <View style={[styles.statIcon, styles.infoIcon]}>
                <Ionicons name="analytics-outline" size={18} color={MavoraColors.info} />
              </View>
              <Text style={styles.statValue}>{summary.totalOrders}</Text>
              <Text style={styles.statLabel}>Total orders</Text>
              <Text style={styles.statDetail}>Across all businesses</Text>
            </View>
          </View>

          <View style={styles.chartGrid}>
            <View style={styles.chartCard}>
              <View style={styles.chartHeading}>
                <Text style={styles.chartTitle}>Revenue mix</Text>
                <Text style={styles.chartCaption}>Last 30 days</Text>
              </View>
              <DonutChart
                slices={[
                  {
                    label: "Subscriptions",
                    value: summary.subscriptionRevenue,
                    color: CHART_COLORS[0],
                  },
                  { label: "Orders", value: summary.orderRevenue, color: CHART_COLORS[1] },
                ]}
                emptyLabel="No revenue recorded yet."
              />
            </View>
            <View style={styles.chartCard}>
              <View style={styles.chartHeading}>
                <Text style={styles.chartTitle}>Business status</Text>
                <Text style={styles.chartCaption}>Across the platform</Text>
              </View>
              <DonutChart
                centerLabel={String(
                  summary.activeBusinesses +
                    summary.trialBusinesses +
                    summary.suspendedBusinesses,
                )}
                slices={[
                  {
                    label: "Active",
                    value: summary.activeBusinesses,
                    color: CHART_COLORS[0],
                  },
                  { label: "On trial", value: summary.trialBusinesses, color: CHART_COLORS[4] },
                  {
                    label: "Suspended",
                    value: summary.suspendedBusinesses,
                    color: CHART_COLORS[1],
                  },
                ]}
                emptyLabel="No businesses yet."
              />
            </View>
          </View>
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Needs attention</Text>
      <View style={styles.attentionGrid}>
        <Pressable
          onPress={() => router.push("/applications")}
          style={({ pressed }) => [styles.attentionCard, pressed && styles.pressed]}>
          <View style={[styles.attentionIcon, styles.infoIcon]}>
            <Ionicons name="document-text-outline" size={18} color={MavoraColors.info} />
          </View>
          <View style={styles.attentionCopy}>
            <Text style={styles.attentionValue}>{pendingApplications}</Text>
            <Text style={styles.attentionLabel}>Pending applications</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={MavoraColors.textSecondary} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/subscriptions")}
          style={({ pressed }) => [styles.attentionCard, pressed && styles.pressed]}>
          <View style={[styles.attentionIcon, styles.warningIcon]}>
            <Ionicons name="card-outline" size={18} color={MavoraColors.warning} />
          </View>
          <View style={styles.attentionCopy}>
            <Text style={styles.attentionValue}>{pendingPayments}</Text>
            <Text style={styles.attentionLabel}>Pending payments</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={MavoraColors.textSecondary} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/businesses")}
          style={({ pressed }) => [styles.attentionCard, pressed && styles.pressed]}>
          <View style={[styles.attentionIcon, styles.adminIcon]}>
            <Ionicons name="storefront-outline" size={18} color={MavoraColors.admin} />
          </View>
          <View style={styles.attentionCopy}>
            <Text style={styles.attentionValue}>{pendingBusinesses}</Text>
            <Text style={styles.attentionLabel}>Pending businesses</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={MavoraColors.textSecondary} />
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Manage</Text>
      <View style={styles.linkGrid}>
        {MANAGEMENT_CARDS.map((card) => (
          <Link key={card.label} href={card.href} asChild>
            <Pressable style={StyleSheet.flatten([styles.linkCard, { flexBasis: actionBasis }])}>
              <View style={[styles.linkIcon, styles[`${card.tone}Icon`]]}>
                <Ionicons
                  name={card.icon}
                  size={18}
                  color={toneColor(card.tone)}
                />
              </View>
              <View style={styles.linkCopy}>
                <Text style={styles.linkLabel}>{card.label}</Text>
                <Text style={styles.linkDescription}>{card.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={MavoraColors.textSecondary} />
            </Pressable>
          </Link>
        ))}
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Recent orders</Text>
          <Text style={styles.sectionSubtitle}>The newest orders across the platform</Text>
        </View>
        <Link href="/admin-orders" asChild>
          <Pressable style={styles.textAction}>
            <Text style={styles.textActionLabel}>View all</Text>
            <Ionicons name="arrow-forward" size={14} color={MavoraColors.admin} />
          </Pressable>
        </Link>
      </View>

      {isLoading && orders.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : recentOrders.length ? (
        <View style={styles.orderList}>
          {recentOrders.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderIcon}>
                <Ionicons name="receipt-outline" size={17} color={MavoraColors.admin} />
              </View>
              <View style={styles.orderCopy}>
                <Text style={styles.orderTitle}>Order #{order.orderNumber}</Text>
                <Text numberOfLines={1} style={styles.orderMeta}>
                  {order.businessName} · {order.branchName}
                </Text>
              </View>
              <View style={styles.orderValue}>
                <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : !isLoading ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={30} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.secondaryText}>Customer orders will appear here.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

function toneColor(tone: ManagementCard["tone"]) {
  switch (tone) {
    case "secondary":
      return MavoraColors.secondary;
    case "info":
      return MavoraColors.info;
    case "warning":
      return MavoraColors.warning;
    default:
      return MavoraColors.admin;
  }
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 112,
    backgroundColor: "#F7F8FB",
    gap: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerCopy: { flex: 1, gap: 4 },
  eyebrow: { color: MavoraColors.admin, fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  title: { color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  refreshButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    minWidth: 150,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 4,
  },
  statIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    marginBottom: 4,
  },
  adminIcon: { backgroundColor: "#E8EBF5" },
  secondaryIcon: { backgroundColor: "#E7F4EA" },
  infoIcon: { backgroundColor: "#EAF1FA" },
  warningIcon: { backgroundColor: "#FFF5D9" },
  statValue: { color: MavoraColors.textPrimary, fontSize: 19, fontWeight: "800" },
  statLabel: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "700" },
  statDetail: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 15 },
  chartGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chartCard: {
    flexGrow: 1,
    flexBasis: 280,
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chartHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  chartTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  chartCaption: { color: MavoraColors.textSecondary, fontSize: 10 },
  secondaryText: { color: MavoraColors.textSecondary, fontSize: 12 },
  sectionTitle: {
    marginTop: 6,
    marginBottom: 2,
    color: MavoraColors.textPrimary,
    fontSize: 16,
    fontWeight: "800",
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 6,
  },
  sectionSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 12 },
  attentionGrid: { gap: 8 },
  attentionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  attentionIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },
  attentionCopy: { flex: 1, gap: 2 },
  attentionValue: { color: MavoraColors.textPrimary, fontSize: 18, fontWeight: "800" },
  attentionLabel: { color: MavoraColors.textSecondary, fontSize: 12 },
  pressed: { opacity: 0.78 },
  linkGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  linkCard: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    minHeight: 70,
  },
  linkIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
  },
  linkCopy: { flex: 1, gap: 2 },
  linkLabel: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  linkDescription: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 15 },
  emptyState: {
    minHeight: 160,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyTitle: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "800" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  errorText: { flex: 1, color: MavoraColors.danger, fontSize: 12 },
  retryText: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  textAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
  },
  textActionLabel: { color: MavoraColors.admin, fontSize: 12, fontWeight: "700" },
  orderList: {
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  orderIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#E8EBF5",
  },
  orderCopy: { flex: 1, gap: 2 },
  orderTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  orderMeta: { color: MavoraColors.textSecondary, fontSize: 11 },
  orderValue: { alignItems: "flex-end", gap: 2 },
  orderTotal: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  orderDate: { color: MavoraColors.textSecondary, fontSize: 10 },
});