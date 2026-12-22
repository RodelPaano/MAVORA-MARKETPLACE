import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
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
import { OrderDoneCheck } from "@/features/shared/presentation/components/order-done-check";
import { CHART_COLORS } from "@/features/shared/presentation/components/charts/donut-chart";
import { DonutChart } from "@/features/shared/presentation/components/charts/donut-chart";
import { LineTrendChart } from "@/features/shared/presentation/components/charts/line-trend-chart";
import { SalesBarChart } from "@/features/seller/presentation/components/sales-bar-chart";
import {
  fetchDailySales,
  fetchSellerExpenses,
  fetchTopProducts,
  summarizeExpenseCategories,
  summarizeInventoryValuation,
  type SalesDay,
  type SellerExpense,
  type TopProduct,
} from "@/features/seller/presentation/controllers/seller.controller";
import { fetchSellerInventory } from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerBranches,
  fetchSellerBusinesses,
  fetchSellerProducts,
  type SellerBranch,
  type SellerBusiness,
  type SellerProduct,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerOrders,
  type SellerOrderSummary,
} from "@/features/seller/presentation/controllers/seller.controller";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { BranchLocationSetup } from "@/features/seller/presentation/components/branch-location-setup";
import { useSellerOrderFeed } from "@/features/seller/presentation/hooks/use-seller-order-feed";
import { useSellerWorkspace } from "@/features/seller/presentation/layouts/seller-workspace-layout";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";

type DashboardData = {
  businesses: SellerBusiness[];
  branches: SellerBranch[];
  products: SellerProduct[];
  orders: SellerOrderSummary[];
  dailySales: SalesDay[];
  topProducts: TopProduct[];
  expenses: SellerExpense[];
  stockCost: number;
};

type DashboardAction = {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: Href;
  tone: "green" | "orange" | "blue" | "purple";
  feature?: string;
};

const EMPTY_DASHBOARD: DashboardData = {
  businesses: [],
  branches: [],
  products: [],
  orders: [],
  dailySales: [],
  topProducts: [],
  expenses: [],
  stockCost: 0,
};

const weekday = (date: string) => {
  const value = new Date(`${date}T00:00:00`);
  return Number.isNaN(value.getTime())
    ? date
    : value.toLocaleDateString("en-PH", { weekday: "short" });
};

const dashboardActions: DashboardAction[] = [
  {
    title: "Products",
    description: "Catalog, prices, photos",
    icon: "pricetags-outline",
    route: "/seller-products",
    tone: "orange",
  },
  {
    title: "Orders",
    description: "Fulfillment and payments",
    icon: "receipt-outline",
    route: "/seller-orders",
    tone: "green",
    feature: "order_management",
  },
  {
    title: "Reviews",
    description: "Ratings and feedback",
    icon: "star-outline",
    route: "/seller-reviews",
    tone: "orange",
  },
  {
    title: "Profit per product",
    description: "Cost, expenses, and margin",
    icon: "trending-up-outline",
    route: "/seller-profitability",
    tone: "green",
  },
  {
    title: "Inventory",
    description: "Stock and availability",
    icon: "cube-outline",
    route: "/inventory",
    tone: "blue",
    feature: "inventory_alerts",
  },
  {
    title: "Branches",
    description: "Locations and hours",
    icon: "location-outline",
    route: "/branch",
    tone: "purple",
  },
  {
    title: "Expenses",
    description: "Operating costs",
    icon: "wallet-outline",
    route: "/expenses",
    tone: "orange",
    feature: "expense_tracking",
  },
  {
    title: "Reports & activity",
    description: "Analytics and audit history",
    icon: "bar-chart-outline",
    route: "/analytics",
    tone: "green",
    feature: "sales_reports",
  },
  {
    title: "Live sales",
    description: "Sales update by themselves",
    icon: "pulse-outline",
    route: "/live-sales",
    tone: "blue",
    feature: "realtime_monitoring",
  },
  {
    title: "Branch comparison",
    description: "Compare branch performance",
    icon: "git-compare-outline",
    route: "/branch-performance",
    tone: "purple",
    feature: "multi_branch_reports",
  },
  {
    title: "Messages",
    description: "Answer your customers",
    icon: "chatbubbles-outline",
    route: "/seller-messages",
    tone: "green",
    feature: "messaging",
  },
  {
    title: "Business settings",
    description: "Payments, delivery, pickup",
    icon: "settings-outline",
    route: "/settings",
    tone: "purple",
  },
  {
    title: "Subscription",
    description: "Plan and billing status",
    icon: "card-outline",
    route: "/subscription",
    tone: "blue",
  },
];

/** Every plan feature the workspace can show, in a stable order. */
const planFeatureCatalog: {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: "order_management", label: "Order management", icon: "receipt-outline" },
  { key: "expense_tracking", label: "Expense tracking", icon: "wallet-outline" },
  { key: "sales_reports", label: "Sales reports", icon: "bar-chart-outline" },
  { key: "inventory_alerts", label: "Inventory alerts", icon: "cube-outline" },
  { key: "advanced_analytics", label: "Advanced analytics", icon: "analytics-outline" },
  { key: "multi_branch_reports", label: "Branch comparisons", icon: "git-compare-outline" },
  { key: "order_notifications", label: "Order notifications", icon: "notifications-outline" },
  { key: "cancellation_notifications", label: "Cancellation alerts", icon: "alert-circle-outline" },
  { key: "realtime_monitoring", label: "Real-time monitoring", icon: "pulse-outline" },
  { key: "messaging", label: "Seller messaging", icon: "chatbubbles-outline" },
];

const closedOrderStatuses = new Set([
  "cancelled",
  "completed",
  "delivered",
  "picked_up",
]);

/** One load for the whole overview: counts, sales, costs and best sellers. */
async function fetchDashboardData(profileId: string): Promise<DashboardData> {
  const businesses = await fetchSellerBusinesses(profileId);
  const businessIds = businesses.map((business) => business.id);
  const [branchGroups, productGroups, orders, dailySales, topProducts, expenseGroups, inventory] =
    await Promise.all([
      Promise.all(businesses.map((business) => fetchSellerBranches(business.id))),
      Promise.all(businesses.map((business) => fetchSellerProducts(business.id))),
      fetchSellerOrders(profileId),
      fetchDailySales(businessIds, 30),
      fetchTopProducts(businessIds, 30),
      Promise.all(businesses.map((business) => fetchSellerExpenses(business.id))),
      fetchSellerInventory(profileId),
    ]);
  return {
    businesses,
    branches: branchGroups.flat(),
    products: productGroups.flat(),
    orders,
    dailySales,
    topProducts,
    expenses: expenseGroups.flat(),
    stockCost: summarizeInventoryValuation(inventory).totalCost,
  };
}

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  });

function formatStatus(value: string) {
  return value.replace(/_/g, " ");
}

function formatOrderDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  });
}

function StatCard({
  label,
  value,
  detail,
  icon,
  tone,
  compact = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: DashboardAction["tone"];
  compact?: boolean;
}) {
  return (
    <View style={[styles.statCard, compact && styles.statCardCompact]}>
      <View
        style={[
          styles.statIcon,
          compact && styles.statIconCompact,
          styles[`${tone}Icon`],
        ]}>
        <Ionicons
          name={icon}
          size={compact ? 15 : 17}
          color={styles[`${tone}Color`].color}
        />
      </View>
      <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>{label}</Text>
      <Text
        numberOfLines={1}
        style={[styles.statValue, compact && styles.statValueCompact]}>
        {value}
      </Text>
      <Text style={[styles.statDetail, compact && styles.statDetailCompact]}>
        {detail}
      </Text>
    </View>
  );
}

export default function SellerDashboardScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const workspace = useSellerWorkspace();
  const userId = user?.id;
  const [data, setData] = useState<DashboardData>(EMPTY_DASHBOARD);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const {
    notifications: unreadNotifications,
    refreshNotifications,
  } = useUnreadBadges();
  const [liveAlert, setLiveAlert] = useState<{
    orderId: string;
    orderNumber: string;
    total: number;
  } | null>(null);

  const loadDashboard = useCallback(
    async (refresh = false) => {
      if (!userId) {
        return;
      }

      if (refresh) setIsRefreshing(true);

      try {
        setData(await fetchDashboardData(userId));
        setErrorMessage("");
        void refreshNotifications();
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your seller overview.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [refreshNotifications, userId],
  );

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setIsLoading(true);
      return loadDashboard();
    });
    return () => {
      active = false;
    };
  }, [loadDashboard, userId]);

  // Live notification: a new order pops up on the dashboard by itself.
  useSellerOrderFeed({
    businessIds: data.businesses.map((business) => business.id),
    onChange: (eventType, row) => {
      if (eventType !== "INSERT" || !row.id) return;
      setLiveAlert({
        orderId: String(row.id),
        orderNumber: String(row.order_number ?? ""),
        total: Number(row.total ?? 0),
      });
      void loadDashboard();
    },
  });

  const activeBranchCount = data.branches.filter(
    (branch) => branch.status === "active",
  ).length;
  const activeProductCount = data.products.filter(
    (product) => product.status === "active",
  ).length;
  const recentOrders = data.orders.slice(0, 4);
  const branchesWithoutLocation = data.branches.filter(
    (branch) => branch.latitude === null || branch.longitude === null,
  );
  const openOrderCount = useMemo(
    () =>
      data.orders.filter(
        (order) => !closedOrderStatuses.has(order.status.toLowerCase()),
      ).length,
    [data.orders],
  );
  const isCompact = width < 640;
  const isChartCompact = isCompact;
  const actionColumns = width >= 1120 ? 3 : 2;
  const actionCardBasis = actionColumns === 3 ? "31.5%" : "47.5%";
  const availableActions = dashboardActions.filter(
    (action) => !action.feature || workspace.features.has(action.feature),
  );
  const workspacePlanNames = [
    ...new Set(workspace.plans.map((plan) => plan.planName)),
  ];
  const workspaceFeatureNames = [...workspace.features].map((feature) =>
    feature.replace(/_/g, " "),
  );
  const lockedPlanFeatures = planFeatureCatalog.filter(
    (feature) => !workspace.features.has(feature.key),
  );
  const statColumns = width >= 1120 ? 4 : 2;
  const statCardBasis = statColumns === 4 ? "22.8%" : "47.5%";
  const chartBasis = "47.5%";
  const last7Days = data.dailySales.slice(-7);
  const monthSales = data.dailySales.reduce((sum, day) => sum + day.revenue, 0);
  const monthOrders = data.dailySales.reduce((sum, day) => sum + day.orders, 0);
  const expenseTotal = data.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const estimatedProfit = monthSales - expenseTotal;
  const expenseSlices = summarizeExpenseCategories(data.expenses)
    .slice(0, 5)
    .map((item, index) => ({
      label: item.label,
      value: item.total,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }));
  const productSlices = data.topProducts.map((product, index) => ({
    label: product.name,
    value: product.revenue,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: width < 600 ? 16 : 24 },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => void loadDashboard(true)}
          tintColor={MavoraColors.primary}
        />
      }
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>MAVORA SELLER</Text>
          <Text style={styles.pageTitle}>Business overview</Text>
          <Text style={styles.pageSubtitle}>
            A clear view of your stores, stock, and incoming orders.
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open notifications"
            onPress={() => router.push("/notifications")}
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name="notifications-outline"
              size={19}
              color={MavoraColors.secondary}
            />
            {unreadNotifications > 0 ? (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </Text>
              </View>
            ) : null}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open seller profile"
            onPress={() => router.push("/seller-profile")}
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name="person-outline"
              size={19}
              color={MavoraColors.secondary}
            />
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.hero,
          {
            backgroundColor: workspace.theme.hero,
            flexDirection: width < 640 ? "column" : "row",
            alignItems: width < 640 ? "stretch" : "center",
            padding: width < 640 ? 20 : 28,
          },
        ]}>
        <View style={styles.heroCopy}>
          <View style={styles.heroEyebrowRow}>
            <View style={styles.liveDot} />
            <Text style={styles.heroEyebrow}>YOUR SELLER WORKSPACE</Text>
            {workspacePlanNames.length ? (
              <View style={styles.heroPlanPill}>
                <Ionicons name="card-outline" size={11} color="#153B32" />
                <Text numberOfLines={1} style={styles.heroPlanPillText}>
                  {workspacePlanNames.join(" · ")}
                </Text>
              </View>
            ) : null}
          </View>
          <Text numberOfLines={1} style={styles.heroTitle}>
            {data.businesses[0]?.name ?? "Your business"}
          </Text>
          <Text style={styles.heroSubtitle}>
            {data.businesses.length
              ? `${activeBranchCount} active ${
                  activeBranchCount === 1 ? "branch" : "branches"
                } · ${activeProductCount} products live · ${formatStatus(
                  data.businesses[0]?.status ?? "",
                )}`
              : "Set up your business to start selling on MAVORA."}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push(
              data.businesses.length ? "/seller-product/create" : "/apply-seller",
            )
          }
          style={({ pressed }) => [
            styles.heroButton,
            width < 640 && styles.heroButtonCompact,
            pressed && styles.heroButtonPressed,
          ]}>
          <Ionicons name="add" size={18} color={MavoraColors.secondary} />
          <Text style={styles.heroButtonText}>
            {data.businesses.length ? "Add product" : "Set up business"}
          </Text>
        </Pressable>
        <View pointerEvents="none" style={styles.heroDecoration}>
          <Ionicons name="storefront-outline" size={138} color="#FFFFFF" />
        </View>
      </View>

      {workspace.plans.length ? (
        <View
          style={[
            styles.planSummaryCard,
            { borderLeftColor: workspace.theme.accent },
          ]}>
          <View style={styles.planSummaryTop}>
            <View style={styles.planSummaryCopy}>
              <Text style={styles.planSummaryEyebrow}>SUBSCRIPTION OVERVIEW</Text>
              <Text style={styles.planSummaryName}>
                {workspacePlanNames.join(" · ")}
              </Text>
              <Text style={styles.planSummaryBusinesses}>
                {workspace.plans
                  .map((plan) => `${plan.businessName} · ${formatStatus(plan.status)}`)
                  .join("  /  ")}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/subscription")}
              style={[
                styles.planDetailsButton,
                { backgroundColor: workspace.theme.accentLight },
              ]}>
              <Text
                style={[
                  styles.planDetailsButtonText,
                  { color: workspace.theme.accent },
                ]}>
                Plan details
              </Text>
              <Ionicons
                name="arrow-forward"
                size={13}
                color={workspace.theme.accent}
              />
            </Pressable>
          </View>
          <View style={styles.planFeatureList}>
            {workspaceFeatureNames.slice(0, 6).map((feature) => (
              <View
                key={feature}
                style={[
                  styles.planFeatureChip,
                  { backgroundColor: workspace.theme.accentLight },
                ]}>
                <Text
                  style={[
                    styles.planFeatureText,
                    { color: workspace.theme.accent },
                  ]}>
                  {feature}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : !workspace.isLoading ? (
        <View style={styles.noPlanSummary}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={MavoraColors.textSecondary}
          />
          <Text style={styles.noPlanSummaryText}>
            {workspace.errorMessage
              ? "Plan details could not load; plan-specific tools stay hidden."
              : "No active subscription is attached to this seller workspace yet."}
          </Text>
        </View>
      ) : null}

      {workspace.plans.length ? (
        <View style={styles.planToolsCard}>
          <View style={styles.planToolsHeader}>
            <View style={styles.planToolsCopy}>
              <Text style={styles.planToolsEyebrow}>YOUR SUBSCRIPTION</Text>
              <Text style={styles.planToolsTitle}>
                Tools in {workspacePlanNames.join(" · ")}
              </Text>
              <Text style={styles.planToolsSubtitle}>
                Your dashboard shows only the tools your plan includes.
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/subscription")}
              style={[
                styles.planToolsButton,
                { backgroundColor: workspace.theme.accentLight },
              ]}>
              <Text
                style={[
                  styles.planToolsButtonText,
                  { color: workspace.theme.accent },
                ]}>
                Manage plan
              </Text>
            </Pressable>
          </View>

          <View style={styles.planToolsGrid}>
            {planFeatureCatalog.map((feature) => {
              const included = workspace.features.has(feature.key);
              return (
                <View
                  key={feature.key}
                  style={[
                    styles.planToolItem,
                    !included && styles.planToolItemLocked,
                  ]}>
                  <View
                    style={[
                      styles.planToolIcon,
                      {
                        backgroundColor: included
                          ? workspace.theme.accentLight
                          : "#F2EFEC",
                      },
                    ]}>
                    <Ionicons
                      name={included ? feature.icon : "lock-closed"}
                      size={14}
                      color={included ? workspace.theme.accent : "#A9A199"}
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.planToolLabel,
                      !included && styles.planToolLabelLocked,
                    ]}>
                    {feature.label}
                  </Text>
                  {!included ? (
                    <Text style={styles.planToolLockedTag}>UPGRADE</Text>
                  ) : (
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={workspace.theme.accent}
                    />
                  )}
                </View>
              );
            })}
          </View>

          {lockedPlanFeatures.length ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/renew")}
              style={[
                styles.planToolsCta,
                { backgroundColor: workspace.theme.accent },
              ]}>
              <Ionicons name="sparkles-outline" size={15} color="#FFFFFF" />
              <Text style={styles.planToolsCtaText}>
                Unlock {lockedPlanFeatures.length} more{" "}
                {lockedPlanFeatures.length === 1 ? "tool" : "tools"}
              </Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {liveAlert ? (
        <View style={styles.liveAlert}>
          <View style={styles.liveAlertIcon}>
            <Ionicons name="notifications" size={18} color="#FFFFFF" />
          </View>
          <View style={styles.liveAlertCopy}>
            <Text style={styles.liveAlertTitle}>
              New order{liveAlert.orderNumber ? ` #${liveAlert.orderNumber}` : ""}
            </Text>
            <Text style={styles.liveAlertText}>
              {formatPrice(liveAlert.total)} · open it to confirm
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(`/seller-order/${liveAlert.orderId}`)}
            style={styles.liveAlertAction}>
            <Text style={styles.liveAlertActionText}>View</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss new order alert"
            onPress={() => setLiveAlert(null)}
            style={styles.liveAlertClose}>
            <Ionicons name="close" size={15} color="#5F5954" />
          </Pressable>
        </View>
      ) : null}

      <BranchLocationSetup
        branches={branchesWithoutLocation}
        onSaved={() => void loadDashboard()}
      />

      {errorMessage ? (
        <View style={styles.errorCard}>
          <Ionicons
            name="alert-circle-outline"
            size={20}
            color={MavoraColors.danger}
          />
          <View style={styles.errorCopy}>
            <Text accessibilityRole="alert" style={styles.errorTitle}>
              Overview could not be loaded
            </Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadDashboard()}
            style={styles.retryButton}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>At a glance</Text>
          <Text style={styles.sectionSubtitle}>
            Live counts from your business workspace
          </Text>
        </View>
        {isLoading ? (
          <ActivityIndicator size="small" color={MavoraColors.primary} />
        ) : null}
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCell, { flexBasis: statCardBasis }]}>
          <StatCard
            label="Orders"
            value={monthOrders.toLocaleString("en-PH")}
            detail={`${openOrderCount} need action`}
            icon="receipt-outline"
            tone="green"
            compact={isCompact}
          />
        </View>
        <View style={[styles.statCell, { flexBasis: statCardBasis }]}>
          <StatCard
            label="Sales"
            value={formatPrice(monthSales)}
            detail="Last 30 days"
            icon="trending-up-outline"
            tone="blue"
            compact={isCompact}
          />
        </View>
        <View style={[styles.statCell, { flexBasis: statCardBasis }]}>
          <StatCard
            label="Expenses"
            value={formatPrice(expenseTotal)}
            detail={`Stock on hand ${formatPrice(data.stockCost)}`}
            icon="wallet-outline"
            tone="orange"
            compact={isCompact}
          />
        </View>
        <View style={[styles.statCell, { flexBasis: statCardBasis }]}>
          <StatCard
            label="Est. profit"
            value={formatPrice(estimatedProfit)}
            detail="Sales minus expenses"
            icon="sparkles-outline"
            tone="purple"
            compact={isCompact}
          />
        </View>
      </View>

      <View style={styles.chartGrid}>
        <View
          style={[
            styles.chartCard,
            isCompact && styles.chartCardCompact,
            { flexBasis: chartBasis },
          ]}>
          <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
            <Text style={styles.chartTitle}>Sales overview</Text>
            <Text style={styles.chartCaption}>Last 7 days</Text>
          </View>
          <LineTrendChart
            accent={workspace.theme.accent}
            height={isCompact ? 92 : 148}
            points={last7Days.map((day) => ({
              label: weekday(day.date),
              value: day.revenue,
            }))}
          />
        </View>

        <View
          style={[
            styles.chartCard,
            isCompact && styles.chartCardCompact,
            { flexBasis: chartBasis },
          ]}>
          <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
            <Text style={styles.chartTitle}>Orders overview</Text>
            <Text style={styles.chartCaption}>Last 7 days</Text>
          </View>
          <SalesBarChart
            accent={workspace.theme.accent}
            height={isCompact ? 92 : 148}
            bars={last7Days.map((day) => ({
              label: weekday(day.date),
              value: day.orders,
            }))}
            emptyLabel="No orders this week yet."
          />
        </View>

        <View
          style={[
            styles.chartCard,
            isCompact && styles.chartCardCompact,
            { flexBasis: chartBasis },
          ]}>
          <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
            <Text style={styles.chartTitle}>Top products</Text>
            <Text style={styles.chartCaption}>Last 30 days</Text>
          </View>
          <DonutChart
            compact={isChartCompact}
            slices={productSlices}
            emptyLabel="No product sales yet."
          />
        </View>

        <View
          style={[
            styles.chartCard,
            isCompact && styles.chartCardCompact,
            { flexBasis: chartBasis },
          ]}>
          <View style={[styles.chartHeading, isCompact && styles.chartHeadingCompact]}>
            <Text style={styles.chartTitle}>Expenses by category</Text>
            <Text style={styles.chartCaption}>Automatic</Text>
          </View>
          <DonutChart
            compact={isChartCompact}
            slices={expenseSlices}
            centerLabel={formatPrice(expenseTotal)}
            emptyLabel="No expenses logged yet."
          />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>My businesses</Text>
          <Text style={styles.sectionSubtitle}>
            {data.businesses.length
              ? "Status and access across your stores"
              : "Your approved business workspaces will appear here"}
          </Text>
        </View>
        {data.businesses.length ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/settings")}
            style={styles.textAction}>
            <Text style={styles.textActionLabel}>Manage</Text>
            <Ionicons
              name="arrow-forward"
              size={14}
              color={MavoraColors.secondary}
            />
          </Pressable>
        ) : null}
      </View>

      {data.businesses.length ? (
        <View style={styles.businessList}>
          {data.businesses.map((business) => (
            <View key={business.id} style={styles.businessCard}>
              <View style={styles.businessIcon}>
                <Text style={styles.businessInitial}>
                  {business.name.trim().charAt(0).toUpperCase() || "S"}
                </Text>
              </View>
              <View style={styles.businessCopy}>
                <Text numberOfLines={1} style={styles.businessName}>
                  {business.name}
                </Text>
                <Text style={styles.businessMeta}>
                  {business.codEnabled ? "Cash payments enabled" : "Manage payment options"}
                  {business.deliveryEnabled ? " · Delivery enabled" : ""}
                </Text>
              </View>
              <View
                style={[
                  styles.statusPill,
                  ["active", "trial"].includes(business.status.toLowerCase())
                    ? styles.statusActive
                    : styles.statusInactive,
                ]}>
                <Text
                  style={[
                    styles.statusText,
                    ["active", "trial"].includes(business.status.toLowerCase())
                      ? styles.statusActiveText
                      : styles.statusInactiveText,
                  ]}>
                  {formatStatus(business.status)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : isLoading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading your businesses…</Text>
        </View>
      ) : !errorMessage ? (
        <View style={styles.emptyBusinessCard}>
          <View style={styles.emptyBusinessIcon}>
            <Ionicons
              name="storefront-outline"
              size={23}
              color={MavoraColors.secondary}
            />
          </View>
          <View style={styles.emptyBusinessCopy}>
            <Text style={styles.emptyBusinessTitle}>No business linked yet</Text>
            <Text style={styles.secondaryText}>
              Apply to start a seller business or ask an owner to invite you.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/apply-seller")}
            style={styles.smallPrimaryButton}>
            <Text style={styles.smallPrimaryButtonText}>Get started</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Manage your store</Text>
          <Text style={styles.sectionSubtitle}>
            All your seller tools, organized in one place
          </Text>
        </View>
      </View>
      <View style={styles.actionsGrid}>
        {availableActions.map((action) => (
          <Pressable
            key={action.title}
            accessibilityRole="button"
            accessibilityLabel={`${action.title}. ${action.description}`}
            onPress={() => router.push(action.route)}
            style={({ pressed }) => [
              styles.actionCard,
              isCompact && styles.actionCardCompact,
              { flexBasis: actionCardBasis },
              pressed && styles.actionCardPressed,
            ]}>
            <View
              style={[
                styles.actionIcon,
                isCompact && styles.actionIconCompact,
                styles[`${action.tone}Icon`],
              ]}>
              <Ionicons
                name={action.icon}
                size={isCompact ? 17 : 20}
                color={styles[`${action.tone}Color`].color}
              />
            </View>
            <View style={[styles.actionCopy, isCompact && styles.actionCopyCompact]}>
              <Text style={[styles.actionTitle, isCompact && styles.actionTitleCompact]}>
                {action.title}
              </Text>
              <Text
                numberOfLines={isCompact ? 2 : 1}
                style={[
                  styles.actionDescription,
                  isCompact && styles.actionDescriptionCompact,
                ]}>
                {action.description}
              </Text>
            </View>
            {!isCompact ? (
              <Ionicons
                name="chevron-forward"
                size={17}
                color={MavoraColors.textSecondary}
              />
            ) : null}
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Recent orders</Text>
          <Text style={styles.sectionSubtitle}>
            Keep an eye on customer orders that need attention
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/seller-orders")}
          style={styles.textAction}>
          <Text style={styles.textActionLabel}>View all</Text>
          <Ionicons
            name="arrow-forward"
            size={14}
            color={MavoraColors.secondary}
          />
        </Pressable>
      </View>

      {isLoading && !data.orders.length ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={MavoraColors.primary} />
          <Text style={styles.secondaryText}>Loading recent orders…</Text>
        </View>
      ) : recentOrders.length ? (
        <View style={styles.recentOrderList}>
          {recentOrders.map((order) => (
            <Pressable
              key={order.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: "/seller-order/[orderId]",
                  params: { orderId: order.id },
                })
              }
              style={({ pressed }) => [
                styles.orderCard,
                pressed && styles.actionCardPressed,
              ]}>
              <View style={styles.orderIcon}>
                <Ionicons
                  name="receipt-outline"
                  size={19}
                  color={MavoraColors.secondary}
                />
              </View>
              <View style={styles.orderCopy}>
                <Text style={styles.orderName}>
                  Order #{order.order_number}
                </Text>
                <Text numberOfLines={1} style={styles.orderMeta}>
                  {order.businesses?.business_name ?? "Your business"}
                  {" · "}
                  {formatOrderDate(order.created_at)}
                </Text>
              </View>
              <View style={styles.orderValue}>
                <Text style={styles.orderTotal}>{formatPrice(order.total)}</Text>
                <View style={styles.orderStatusRow}>
                  <OrderDoneCheck status={order.status} size={12} />
                  <Text style={styles.orderStatus}>{formatStatus(order.status)}</Text>
                </View>
              </View>
            </Pressable>
          ))}
          <View style={styles.orderFooter}>
            <Ionicons
              name="time-outline"
              size={15}
              color={MavoraColors.textSecondary}
            />
            <Text style={styles.orderFooterText}>
              {openOrderCount} order{openOrderCount === 1 ? "" : "s"} in progress
              {" · "}latest {data.orders.length === 100 ? "100" : data.orders.length} shown
            </Text>
          </View>
        </View>
      ) : !errorMessage ? (
        <View style={styles.emptyOrdersCard}>
          <View style={styles.emptyBusinessIcon}>
            <Ionicons
              name="receipt-outline"
              size={22}
              color={MavoraColors.secondary}
            />
          </View>
          <View style={styles.emptyBusinessCopy}>
            <Text style={styles.emptyBusinessTitle}>No orders yet</Text>
            <Text style={styles.secondaryText}>
              Customer orders will appear here as soon as they come in.
            </Text>
          </View>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace("/market")}
        style={styles.marketLink}>
        <Ionicons
          name="storefront-outline"
          size={17}
          color={MavoraColors.secondary}
        />
        <Text style={styles.marketLinkText}>Switch to customer marketplace</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: MavoraColors.background },
  content: {
    width: "100%",
    maxWidth: 1180,
    alignSelf: "center",
    gap: 18,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 52,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerCopy: { flex: 1, gap: 4 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  pageTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  bellBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.danger,
  },
  bellBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  profileButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: MavoraColors.surface,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  hero: {
    position: "relative",
    minHeight: 210,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 22,
    padding: 28,
    borderRadius: 24,
    backgroundColor: "#153B32",
  },
  heroCopy: { flex: 1, maxWidth: 640, gap: 9, zIndex: 1 },
  heroEyebrowRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#7FD3A7",
  },
  heroEyebrow: {
    color: "#B7E2C9",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 37,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  heroSubtitle: {
    maxWidth: 550,
    color: "#D3E5DC",
    fontSize: 13,
    lineHeight: 20,
  },
  heroButton: {
    zIndex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 15,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
  },
  heroButtonCompact: { alignSelf: "flex-start" },
  heroButtonPressed: { opacity: 0.84 },
  heroButtonText: {
    color: MavoraColors.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
  heroDecoration: {
    position: "absolute",
    right: 100,
    bottom: -34,
    opacity: 0.07,
    transform: [{ rotate: "-12deg" }],
  },
  planSummaryCard: {
    gap: 12,
    padding: 15,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderColor: MavoraColors.divider,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  planSummaryTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  planSummaryCopy: { flex: 1, minWidth: 0, gap: 4 },
  planSummaryEyebrow: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  planSummaryName: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
  },
  planSummaryBusinesses: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    textTransform: "capitalize",
  },
  planDetailsButton: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  planDetailsButtonText: { fontSize: 10, fontWeight: "800" },
  planFeatureList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  planFeatureChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  planFeatureText: {
    fontSize: 9,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  noPlanSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  noPlanSummaryText: {
    flex: 1,
    color: MavoraColors.textSecondary,
    fontSize: 10,
  },
  liveAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#BFE0CE",
    backgroundColor: "#EAF7EE",
  },
  liveAlertIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: MavoraColors.secondary,
  },
  liveAlertCopy: { flex: 1 },
  liveAlertTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  liveAlertText: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11 },
  liveAlertAction: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: MavoraColors.secondary,
  },
  liveAlertActionText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  liveAlertClose: { padding: 4 },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F1C9C4",
    borderRadius: 14,
    backgroundColor: "#FFF4F2",
  },
  errorCopy: { flex: 1, gap: 3 },
  errorTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  errorMessage: {
    color: MavoraColors.danger,
    fontSize: 12,
    lineHeight: 17,
  },
  retryButton: {
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
  },
  retryText: {
    color: MavoraColors.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 5,
  },
  sectionTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionSubtitle: {
    marginTop: 3,
    color: MavoraColors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  chartGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  chartCard: {
    flexGrow: 1,
    minWidth: 0,
    gap: 10,
    padding: 15,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  chartCardCompact: { padding: 11, gap: 8, borderRadius: 15 },
  chartHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  chartHeadingCompact: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    gap: 2,
  },
  chartTitle: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: "800" },
  chartCaption: { color: MavoraColors.textSecondary, fontSize: 10 },
  statCell: { flexGrow: 1, minWidth: 0 },
  statCard: {
    minHeight: 155,
    padding: 15,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  statCardCompact: { minHeight: 116, padding: 11, borderRadius: 14 },
  statIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  statIconCompact: { width: 30, height: 30, borderRadius: 9 },
  greenIcon: { backgroundColor: "#E6F3EB" },
  orangeIcon: { backgroundColor: "#FFF0E8" },
  blueIcon: { backgroundColor: "#EAF1FA" },
  purpleIcon: { backgroundColor: "#F0EBFA" },
  greenColor: { color: "#1F7A5C" },
  orangeColor: { color: "#D65B25" },
  blueColor: { color: "#3E70A8" },
  purpleColor: { color: "#7152A2" },
  statValue: {
    marginTop: 10,
    color: MavoraColors.textPrimary,
    fontSize: 21,
    fontWeight: "800",
  },
  statValueCompact: { marginTop: 1, fontSize: 16, lineHeight: 20 },
  statLabel: {
    marginTop: 8,
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
  },
  statLabelCompact: { marginTop: 5, fontSize: 10, lineHeight: 14 },
  statDetail: {
    marginTop: 4,
    color: MavoraColors.textSecondary,
    fontSize: 10,
    lineHeight: 14,
  },
  statDetailCompact: { marginTop: 2, fontSize: 9.5, lineHeight: 13 },
  businessList: { gap: 9 },
  businessCard: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  businessIcon: {
    width: 43,
    height: 43,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#E7F3ED",
  },
  businessInitial: {
    color: MavoraColors.secondary,
    fontSize: 17,
    fontWeight: "800",
  },
  businessCopy: { flex: 1, minWidth: 0, gap: 4 },
  businessName: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  businessMeta: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusActive: { backgroundColor: "#E6F3EB" },
  statusInactive: { backgroundColor: "#F2EFED" },
  statusText: { fontSize: 10, fontWeight: "800", textTransform: "capitalize" },
  statusActiveText: { color: MavoraColors.secondary },
  statusInactiveText: { color: MavoraColors.textSecondary },
  textAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 6,
    paddingLeft: 8,
  },
  textActionLabel: {
    color: MavoraColors.secondary,
    fontSize: 11,
    fontWeight: "800",
  },
  loadingCard: {
    minHeight: 94,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  secondaryText: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
  },
  emptyBusinessCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  emptyBusinessIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#E7F3ED",
  },
  emptyBusinessCopy: { flex: 1, gap: 3 },
  emptyBusinessTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  smallPrimaryButton: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  smallPrimaryButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  actionCard: {
    minHeight: 76,
    flexGrow: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  actionCardCompact: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 11,
    minHeight: 110,
  },
  actionCardPressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  actionIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
  },
  actionIconCompact: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  actionCopy: { flex: 1, minWidth: 0, gap: 4 },
  actionCopyCompact: { flex: 0, alignSelf: "stretch", gap: 2 },
  actionTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  actionTitleCompact: { fontSize: 11.5, lineHeight: 15 },
  actionDescription: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
  },
  actionDescriptionCompact: { fontSize: 9.5, lineHeight: 13 },
  recentOrderList: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
  },
  orderCard: {
    minHeight: 74,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#F0ECE8",
  },
  orderIcon: {
    width: 39,
    height: 39,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#E6F3EB",
  },
  orderCopy: { flex: 1, minWidth: 0, gap: 4 },
  orderName: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  orderMeta: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    textTransform: "capitalize",
  },
  orderValue: { alignItems: "flex-end", gap: 4 },
  orderTotal: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  orderStatusRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  orderStatus: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  orderFooter: {
    minHeight: 39,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    backgroundColor: "#FCFBFA",
  },
  orderFooterText: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
  },
  emptyOrdersCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
  },
  marketLink: {
    minHeight: 44,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 12,
  },
  marketLinkText: {
    color: MavoraColors.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
  heroPlanPill: {
    maxWidth: 190,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#D9F0E3",
  },
  heroPlanPillText: {
    flexShrink: 1,
    color: "#153B32",
    fontSize: 9,
    fontWeight: "800",
  },
  planToolsCard: {
    gap: 13,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  planToolsHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  planToolsCopy: { flex: 1, minWidth: 0, gap: 3 },
  planToolsEyebrow: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1,
  },
  planToolsTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
  },
  planToolsSubtitle: {
    color: MavoraColors.textSecondary,
    fontSize: 10.5,
    lineHeight: 15,
  },
  planToolsButton: {
    minHeight: 32,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 9,
  },
  planToolsButtonText: { fontSize: 10, fontWeight: "800" },
  planToolsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  planToolItem: {
    flexGrow: 1,
    flexBasis: 210,
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#E9E3DC",
    backgroundColor: "#FCFBFA",
  },
  planToolItemLocked: {
    backgroundColor: "#FAF8F5",
    borderStyle: "dashed",
  },
  planToolIcon: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  planToolLabel: {
    flex: 1,
    color: MavoraColors.textPrimary,
    fontSize: 11,
    fontWeight: "700",
  },
  planToolLabelLocked: { color: "#A9A199" },
  planToolLockedTag: {
    color: "#B0A79E",
    fontSize: 7.5,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  planToolsCta: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 11,
  },
  planToolsCtaText: { color: "#FFFFFF", fontSize: 11.5, fontWeight: "800" },
  pressed: { opacity: 0.72 },
});
