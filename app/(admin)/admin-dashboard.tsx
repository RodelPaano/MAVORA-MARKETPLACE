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
import { orderStatusLabel } from "@/core/constants/status";
import {
  CHART_COLORS,
  DonutChart,
} from "@/features/shared/presentation/components/charts/donut-chart";
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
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

const formatStatusLabel = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

type ManagementCard = {
  href: Href;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: "admin" | "secondary" | "info" | "warning";
};

type ActivityItem = {
  id: string;
  title: string;
  detail: string;
  date: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: ManagementCard["tone"];
  href: Href;
  orderStatus?: string;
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
    href: "/sellers",
    label: "Sellers",
    description: "Seller accounts and store status",
    icon: "people-circle-outline",
    tone: "secondary",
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
    href: "/admin-notifications",
    label: "Notifications",
    description: "Platform alerts and system updates",
    icon: "notifications-outline",
    tone: "info",
  },
  {
    href: "/categories",
    label: "Categories",
    description: "Manage marketplace categories",
    icon: "pricetags-outline",
    tone: "admin",
  },
  {
    href: "/admin-reviews",
    label: "Reviews",
    description: "Read customer reviews and ratings",
    icon: "star-outline",
    tone: "warning",
  },
  {
    href: "/users",
    label: "Users",
    description: "Accounts, roles and suspension",
    icon: "people-outline",
    tone: "info",
  },
  {
    href: "/staff",
    label: "Staff",
    description: "Monitor staff and stop bad access",
    icon: "briefcase-outline",
    tone: "secondary",
  },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;
  const isChartCompact = isCompact;
  const statColumns = width >= 1024 ? 4 : 2;
  const statBasis = statColumns === 4 ? "23%" : "48%";
  const actionColumns = width >= 1024 ? 3 : 2;
  const actionBasis = actionColumns === 3 ? "31.5%" : "48%";
  const attentionBasis = width >= 960 ? "32%" : "48%";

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
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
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
  const activityLog = useMemo<ActivityItem[]>(() => {
    const entries: ActivityItem[] = [
      ...orders.map((order) => ({
        id: `order-${order.id}`,
        title: `Order #${order.orderNumber}`,
        detail: `${order.businessName} · ${formatPrice(order.total)}`,
        date: order.createdAt,
        icon: "receipt-outline" as const,
        tone: "secondary" as const,
        href: "/admin-orders" as Href,
        orderStatus: order.status,
      })),
      ...applications.map((item) => ({
        id: `application-${item.id}`,
        title: `Application · ${item.businessName}`,
        detail: `${item.applicantName} · ${formatStatusLabel(item.status)}`,
        date: item.createdAt,
        icon: "document-text-outline" as const,
        tone: "info" as const,
        href: "/applications" as Href,
      })),
      ...payments.map((item) => ({
        id: `payment-${item.id}`,
        title: `Subscription · ${item.businessName}`,
        detail: `${item.planName ?? "Plan"} · ${formatPrice(item.amount)} · ${formatStatusLabel(item.status)}`,
        date: item.createdAt,
        icon: "card-outline" as const,
        tone: "warning" as const,
        href: "/subscriptions" as Href,
      })),
      ...businesses.map((item) => ({
        id: `business-${item.id}`,
        title: `Business · ${item.name}`,
        detail: `${item.ownerName} · ${formatStatusLabel(item.status)}`,
        date: item.createdAt,
        icon: "storefront-outline" as const,
        tone: "admin" as const,
        href: "/businesses" as Href,
      })),
    ];
    return entries
      .filter((entry) => !Number.isNaN(new Date(entry.date).getTime()))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);
  }, [applications, businesses, orders, payments]);
  const statCards: {
    label: string;
    value: string;
    detail: string;
    icon: keyof typeof Ionicons.glyphMap;
    tone: ManagementCard["tone"];
  }[] = summary
    ? [
        {
          label: "Subscription revenue",
          value: formatPrice(summary.subscriptionRevenue),
          detail: "Collected in the last 30 days",
          icon: "cash-outline",
          tone: "admin",
        },
        {
          label: "Pending payments",
          value: formatPrice(summary.pendingPayments),
          detail: "Awaiting admin review",
          icon: "time-outline",
          tone: "warning",
        },
        {
          label: "Order revenue",
          value: formatPrice(summary.orderRevenue),
          detail: `${summary.totalOrders} orders placed`,
          icon: "receipt-outline",
          tone: "secondary",
        },
        {
          label: "Total orders",
          value: String(summary.totalOrders),
          detail: "Across all businesses",
          icon: "analytics-outline",
          tone: "info",
        },
      ]
    : [];
  const attentionCards: {
    href: Href;
    label: string;
    value: number;
    icon: keyof typeof Ionicons.glyphMap;
    tone: ManagementCard["tone"];
  }[] = [
    {
      href: "/applications",
      label: "Pending applications",
      value: pendingApplications,
      icon: "document-text-outline",
      tone: "info",
    },
    {
      href: "/subscriptions",
      label: "Pending payments",
      value: pendingPayments,
      icon: "card-outline",
      tone: "warning",
    },
    {
      href: "/businesses",
      label: "Pending businesses",
      value: pendingBusinesses,
      icon: "storefront-outline",
      tone: "admin",
    },
  ];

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
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open admin notifications"
            onPress={() => router.push("/admin-notifications")}
            style={styles.refreshButton}>
            <Ionicons name="notifications-outline" size={18} color={MavoraColors.admin} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh dashboard"
            onPress={() => void load()}
            style={styles.refreshButton}>
            <Ionicons name="refresh" size={18} color={MavoraColors.admin} />
          </Pressable>
        </View>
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
          <View style={styles.sectionHeading}>
            <View style={styles.sectionHeadingCopy}>
              <Text style={[styles.sectionTitle, styles.sectionTitleFlush]}>
                At a glance
              </Text>
              <Text style={styles.sectionSubtitle}>
                Live platform counts from the last 30 days
              </Text>
            </View>
          </View>
          <View style={styles.statsGrid}>
            {statCards.map((card) => (
              <View
                key={card.label}
                style={[
                  styles.statCard,
                  isCompact && styles.statCardCompact,
                  { flexBasis: statBasis },
                ]}>
                <View
                  style={[
                    styles.statIcon,
                    isCompact && styles.statIconCompact,
                    styles[`${card.tone}Icon`],
                  ]}>
                  <Ionicons
                    name={card.icon}
                    size={isCompact ? 15 : 18}
                    color={toneColor(card.tone)}
                  />
                </View>
                <Text style={[styles.statValue, isCompact && styles.statValueCompact]}>
                  {card.value}
                </Text>
                <Text style={[styles.statLabel, isCompact && styles.statLabelCompact]}>
                  {card.label}
                </Text>
                <Text style={[styles.statDetail, isCompact && styles.statDetailCompact]}>
                  {card.detail}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.chartGrid}>
            <View
              style={[
                styles.chartCard,
                isCompact && styles.chartCardCompact,
                { flexBasis: "48%" },
              ]}>
              <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
                <Text style={styles.chartTitle}>Revenue mix</Text>
                <Text style={styles.chartCaption}>Last 30 days</Text>
              </View>
              <DonutChart
                compact={isChartCompact}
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
            <View
              style={[
                styles.chartCard,
                isCompact && styles.chartCardCompact,
                { flexBasis: "48%" },
              ]}>
              <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
                <Text style={styles.chartTitle}>Business status</Text>
                <Text style={styles.chartCaption}>Across the platform</Text>
              </View>
              <DonutChart
                compact={isChartCompact}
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
        {attentionCards.map((card) => (
          <Pressable
            key={card.label}
            onPress={() => router.push(card.href)}
            style={({ pressed }) => [
              styles.attentionCard,
              isCompact && styles.attentionCardCompact,
              { flexBasis: attentionBasis },
              pressed && styles.pressed,
            ]}>
            <View
              style={[
                styles.attentionIcon,
                isCompact && styles.attentionIconCompact,
                styles[`${card.tone}Icon`],
              ]}>
              <Ionicons
                name={card.icon}
                size={isCompact ? 15 : 18}
                color={toneColor(card.tone)}
              />
            </View>
            <View style={styles.attentionCopy}>
              <Text
                style={[
                  styles.attentionValue,
                  isCompact && styles.attentionValueCompact,
                ]}>
                {card.value}
              </Text>
              <Text
                style={[
                  styles.attentionLabel,
                  isCompact && styles.attentionLabelCompact,
                ]}>
                {card.label}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={isCompact ? 14 : 16}
              color={MavoraColors.textSecondary}
            />
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Manage</Text>
      <View style={styles.linkGrid}>
        {MANAGEMENT_CARDS.map((card) => (
          <Link key={card.label} href={card.href} asChild>
            <Pressable
              style={StyleSheet.flatten([
                styles.linkCard,
                isCompact && styles.linkCardCompact,
                { flexBasis: actionBasis },
              ])}>
              <View
                style={[
                  styles.linkIcon,
                  isCompact && styles.linkIconCompact,
                  styles[`${card.tone}Icon`],
                ]}>
                <Ionicons
                  name={card.icon}
                  size={isCompact ? 16 : 18}
                  color={toneColor(card.tone)}
                />
              </View>
              <View style={[styles.linkCopy, isCompact && styles.linkCopyCompact]}>
                <Text style={[styles.linkLabel, isCompact && styles.linkLabelCompact]}>
                  {card.label}
                </Text>
                <Text
                  numberOfLines={isCompact ? 2 : 1}
                  style={[styles.linkDescription, isCompact && styles.linkDescriptionCompact]}>
                  {card.description}
                </Text>
              </View>
              {!isCompact ? (
                <Ionicons name="chevron-forward" size={15} color={MavoraColors.textSecondary} />
              ) : null}
            </Pressable>
          </Link>
        ))}
      </View>

      <View style={styles.sectionHeading}>
        <View style={styles.sectionHeadingCopy}>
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
            <Pressable
              key={order.id}
              accessibilityRole="button"
              onPress={() => router.push("/admin-orders")}
              style={({ pressed }) => [styles.orderCard, pressed && styles.pressed]}>
              <View style={styles.orderIcon}>
                <Ionicons name="receipt-outline" size={17} color={MavoraColors.admin} />
              </View>
              <View style={styles.orderCopy}>
                <Text numberOfLines={1} style={styles.orderTitle}>
                  Order #{order.orderNumber}
                </Text>
                <Text numberOfLines={1} style={styles.orderMeta}>
                  {order.businessName} · {order.branchName}
                </Text>
              </View>
              <View style={styles.orderValue}>
                <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                <View style={styles.orderStatusRow}>
                  <OrderDoneCheck status={order.status} size={12} />
                  <Text numberOfLines={1} style={styles.orderStatus}>
                    {orderStatusLabel(order.status)}
                  </Text>
                </View>
                <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : !isLoading ? (
        <View style={styles.emptyState}>
          <Ionicons name="receipt-outline" size={30} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.secondaryText}>Customer orders will appear here.</Text>
        </View>
      ) : null}

      <View style={styles.sectionHeading}>
        <View style={styles.sectionHeadingCopy}>
          <Text style={[styles.sectionTitle, styles.sectionTitleFlush]}>Activity log</Text>
          <Text style={styles.sectionSubtitle}>
            Latest orders, applications, payments, and businesses
          </Text>
        </View>
      </View>

      {isLoading && activityLog.length === 0 ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={MavoraColors.admin} />
        </View>
      ) : activityLog.length ? (
        <View style={styles.activityList}>
          {activityLog.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => router.push(item.href)}
              style={({ pressed }) => [
                styles.activityCard,
                isCompact && styles.activityCardCompact,
                pressed && styles.pressed,
              ]}>
              <View
                style={[
                  styles.activityIcon,
                  isCompact && styles.activityIconCompact,
                  styles[`${item.tone}Icon`],
                ]}>
                <Ionicons name={item.icon} size={16} color={toneColor(item.tone)} />
              </View>
              <View style={styles.activityCopy}>
                <Text numberOfLines={1} style={styles.activityTitle}>
                  {item.title}
                </Text>
                <Text numberOfLines={1} style={styles.activityDetail}>
                  {item.detail}
                </Text>
              </View>
              <View style={[styles.activitySide, isCompact && styles.activitySideCompact]}>
                {item.orderStatus ? (
                  <View style={styles.orderStatusRow}>
                    <OrderDoneCheck status={item.orderStatus} size={12} />
                    <Text numberOfLines={1} style={styles.orderStatus}>
                      {orderStatusLabel(item.orderStatus)}
                    </Text>
                  </View>
                ) : null}
                <Text numberOfLines={1} style={styles.activityDate}>
                  {formatDate(item.date)}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : !isLoading ? (
        <View style={styles.emptyState}>
          <Ionicons name="pulse-outline" size={30} color={MavoraColors.admin} />
          <Text style={styles.emptyTitle}>No activity yet</Text>
          <Text style={styles.secondaryText}>Platform activity will appear here.</Text>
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
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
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
    minWidth: 0,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
    gap: 4,
  },
  statCardCompact: { padding: 11, gap: 3, borderRadius: 13 },
  statIconCompact: { width: 30, height: 30, borderRadius: 9, marginBottom: 2 },
  statValueCompact: { fontSize: 16, lineHeight: 20 },
  statLabelCompact: { fontSize: 10.5, lineHeight: 14 },
  statDetailCompact: { fontSize: 10, lineHeight: 13 },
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
    minWidth: 0,
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chartCardCompact: { padding: 11, gap: 8, borderRadius: 13 },
  chartHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  chartHeadingCompact: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    gap: 2,
  },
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
  sectionTitleFlush: { marginTop: 0, marginBottom: 0 },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 6,
  },
  sectionSubtitle: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 12 },
  sectionHeadingCopy: { flex: 1, minWidth: 0 },
  attentionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  attentionCard: {
    flexGrow: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  attentionCardCompact: { padding: 10, gap: 8, borderRadius: 12 },
  attentionIconCompact: { width: 30, height: 30, borderRadius: 9 },
  attentionValueCompact: { fontSize: 16 },
  attentionLabelCompact: { fontSize: 10.5, lineHeight: 14 },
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
    minWidth: 0,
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
  linkCardCompact: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 7,
    padding: 11,
    minHeight: 108,
  },
  linkIconCompact: { width: 32, height: 32, borderRadius: 10, alignSelf: "flex-start" },
  linkCopyCompact: { flex: 0, alignSelf: "stretch", gap: 2 },
  linkLabelCompact: { fontSize: 12 },
  linkDescriptionCompact: { fontSize: 10, lineHeight: 14 },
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
  orderCopy: { flex: 1, minWidth: 0, gap: 2 },
  orderTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  orderMeta: { color: MavoraColors.textSecondary, fontSize: 11 },
  orderValue: { alignItems: "flex-end", gap: 2 },
  orderTotal: { color: MavoraColors.admin, fontSize: 13, fontWeight: "800" },
  orderDate: { color: MavoraColors.textSecondary, fontSize: 10 },
  orderStatusRow: { flexDirection: "row", alignItems: "center", gap: 4, maxWidth: "100%" },
  orderStatus: {
    flexShrink: 1,
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  activityList: {
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  activityCardCompact: { gap: 8, padding: 10 },
  activityIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  activityIconCompact: { width: 30, height: 30, borderRadius: 9 },
  activityCopy: { flex: 1, minWidth: 0, gap: 2 },
  activityTitle: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: "800" },
  activityDetail: { color: MavoraColors.textSecondary, fontSize: 11 },
  activitySide: { alignItems: "flex-end", flexShrink: 0, gap: 3, maxWidth: 120 },
  activitySideCompact: { maxWidth: 86 },
  activityDate: { color: MavoraColors.textSecondary, fontSize: 10 },
});