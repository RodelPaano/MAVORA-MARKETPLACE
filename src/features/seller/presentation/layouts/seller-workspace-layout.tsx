import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter, type Href } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { MavoraMark } from "@/components/brand/mavora-logo";
import { MavoraColors } from "@/constants/theme";
import {
  fetchSellerSubscriptionOverview,
  isWorkspaceLocked,
} from "@/features/subscription/presentation/controllers/subscription.controller";
import { fetchSellerBusinesses } from "@/features/seller/presentation/controllers/seller.controller";
import { fetchSellerConversations } from "@/features/messaging/presentation/controllers/messages.controller";
import type { SellerSubscriptionOverview } from "@/features/subscription/presentation/controllers/subscription.controller";
import { PlanLockedScreen } from "@/features/seller/presentation/components/plan-locked";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

type SellerPlanTheme = {
  accent: string;
  accentLight: string;
  hero: string;
};

type SellerWorkspaceContextValue = {
  plans: SellerSubscriptionOverview[];
  features: ReadonlySet<string>;
  theme: SellerPlanTheme;
  isLoading: boolean;
  errorMessage: string;
  refresh(): Promise<void>;
};

const defaultPlanTheme: SellerPlanTheme = {
  accent: MavoraColors.secondary,
  accentLight: "#E6F3EB",
  hero: "#153B32",
};

const planFeatureLabels: Record<string, string> = {
  order_management: "Order management",
  expense_tracking: "Expense tracking",
  sales_reports: "Sales reports",
  inventory_alerts: "Inventory alerts",
  advanced_analytics: "Advanced analytics",
  multi_branch_reports: "Branch comparisons",
  order_notifications: "Order notifications",
  cancellation_notifications: "Cancellation alerts",
  realtime_monitoring: "Real-time monitoring",
  messaging: "Seller messaging",
  online_orders: "Online orders",
  booking: "Bookings",
  store_customization: "Store customization",
  pos: "POS barcode sales",
  product_video: "Product videos",
};

const SellerWorkspaceContext = createContext<SellerWorkspaceContextValue | null>(
  null,
);

type NavigationItem = {
  label: string;
  href: Href;
  icon: keyof typeof Ionicons.glyphMap;
  feature?: string;
  badge?: string;
};

const navigationSections: {
  title: string;
  items: NavigationItem[];
}[] = [
  {
    title: "WORKSPACE",
    items: [{ label: "Overview", href: "/seller-dashboard", icon: "grid-outline" }],
  },
  {
    title: "OPERATIONS",
    items: [
      { label: "Branches", href: "/branch", icon: "location-outline" },
      { label: "Products", href: "/seller-products", icon: "pricetags-outline" },
      {
        label: "POS Monitor",
        href: "/pos-monitor",
        icon: "scan-outline",
        feature: "pos",
      },
      {
        label: "Inventory",
        href: "/inventory",
        icon: "cube-outline",
        feature: "inventory_alerts",
      },
      {
        label: "Orders",
        href: "/seller-orders",
        icon: "receipt-outline",
        feature: "order_management",
      },
      { label: "Reviews", href: "/seller-reviews", icon: "star-outline" },
      {
        label: "Expenses",
        href: "/expenses",
        icon: "wallet-outline",
        feature: "expense_tracking",
      },
      { label: "Customers", href: "/customers", icon: "people-outline" },
      {
        label: "Messages",
        href: "/seller-messages",
        icon: "chatbubbles-outline",
        feature: "messaging",
      },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      {
        label: "Sales reports",
        href: "/analytics",
        icon: "bar-chart-outline",
        feature: "sales_reports",
      },
      {
        label: "Live sales",
        href: "/live-sales",
        icon: "pulse-outline",
        feature: "realtime_monitoring",
      },
      {
        label: "Branch comparison",
        href: "/branch-performance",
        icon: "git-compare-outline",
        feature: "multi_branch_reports",
      },
      { label: "Profit per product", href: "/seller-profitability", icon: "trending-up-outline" },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      { label: "Notifications", href: "/notifications", icon: "notifications-outline" },
      { label: "Subscription", href: "/subscription", icon: "card-outline" },
      { label: "Settings", href: "/settings", icon: "settings-outline" },
      { label: "My profile", href: "/seller-profile", icon: "person-outline" },
    ],
  },
];

function getPlanTheme(plans: SellerSubscriptionOverview[]): SellerPlanTheme {
  const planNames = plans.map((plan) => plan.planName.toLowerCase());
  if (planNames.some((name) => name.includes("enterprise"))) {
    return { accent: "#8A5A00", accentLight: "#FBF2DE", hero: "#5A3B00" };
  }
  if (planNames.some((name) => name.includes("business plus"))) {
    return { accent: "#4659A4", accentLight: "#ECEFFD", hero: "#263B78" };
  }
  if (planNames.some((name) => name.includes("growth") || name.includes("premium"))) {
    return { accent: "#D65B25", accentLight: "#FFF0E8", hero: "#854722" };
  }
  if (planNames.some((name) => name.includes("trial"))) {
    return { accent: "#A66B0D", accentLight: "#FFF5D9", hero: "#6F501B" };
  }
  return defaultPlanTheme;
}

/** Pages a seller may still open after the plan ended. */
const planRoutes = ["/subscription", "/renew", "/settings", "/seller-profile"];

function isPlanRoute(pathname: string) {
  return planRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function isActiveRoute(pathname: string, href: Href) {
  const route = String(href);
  return pathname === route || pathname.startsWith(`${route}/`);
}

function formatPlanStatus(status: string) {
  return status.replace(/_/g, " ");
}

function formatLimit(value: number | null, label: string) {
  return value === null ? `Unlimited ${label}` : `${value} ${label}`;
}

export function useSellerWorkspace() {
  const context = useContext(SellerWorkspaceContext);
  if (!context) {
    throw new Error("useSellerWorkspace must be used inside SellerWorkspaceLayout");
  }
  return context;
}

export function SellerWorkspaceLayout({ children }: PropsWithChildren) {
  const { user, signOut } = useAuth();
  const { colors, isDark } = useMavoraTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const userId = user?.id;
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const [plans, setPlans] = useState<SellerSubscriptionOverview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const { notifications: unreadNotifications } = useUnreadBadges();

  const refresh = useCallback(async () => {
    if (!userId) return;
    setIsRefreshing(true);
    try {
      setPlans(await fetchSellerSubscriptionOverview());
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load subscription features.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    void fetchSellerSubscriptionOverview()
      .then((overview) => {
        if (!active) return;
        setPlans(overview);
        setErrorMessage("");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load subscription features.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    fetchSellerBusinesses(userId)
      .then((businesses) => {
        if (!active || !businesses.length) return;
        return fetchSellerConversations(
          businesses.map((business) => business.id),
          userId,
        );
      })
      .then((conversations) => {
        if (!active || !conversations) return;
        setUnreadMessages(
          conversations.reduce(
            (sum, conversation) => sum + conversation.unreadCount,
            0,
          ),
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId, pathname]);

  const features = useMemo(
    () => new Set(plans.flatMap((plan) => plan.features)),
    [plans],
  );
  const theme = useMemo(() => getPlanTheme(plans), [plans]);
  const isLocked = useMemo(() => isWorkspaceLocked(plans), [plans]);
  const contextValue = useMemo(
    () => ({ plans, features, theme, isLoading, errorMessage, refresh }),
    [plans, features, theme, isLoading, errorMessage, refresh],
  );

  const navigate = (href: Href) => {
    setIsMenuOpen(false);
    router.replace(href);
  };

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await signOut();
    router.replace("/");
  };

  const navigation = (
    <SellerNavigation
      pathname={pathname}
      plans={plans}
      features={features}
      theme={theme}
      isLoading={isLoading}
      isRefreshing={isRefreshing}
      errorMessage={errorMessage}
      onRefresh={() => void refresh()}
      onNavigate={navigate}
      onSignOut={() => void handleSignOut()}
      unreadMessages={unreadMessages}
      unreadNotifications={unreadNotifications}
    />
  );

  return (
    <SellerWorkspaceContext.Provider value={contextValue}>
      <View style={[styles.shell, { backgroundColor: colors.background }]}>
        {isDesktop ? (
          <View
            style={[
              styles.desktopSidebar,
              { backgroundColor: colors.surface, borderRightColor: colors.divider },
            ]}>
            {navigation}
          </View>
        ) : null}
        <View style={styles.main}>
          {!isDesktop ? (
            <View
              style={[
                styles.mobileHeader,
                { backgroundColor: colors.surface, borderBottomColor: colors.divider },
              ]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open seller navigation menu"
                onPress={() => setIsMenuOpen(true)}
                style={[styles.menuButton, { backgroundColor: colors.surfaceAlt }]}>
                <Ionicons
                  name="menu-outline"
                  size={25}
                  color={colors.textPrimary}
                />
              </Pressable>
              <View style={styles.mobileBrand}>
                <MavoraMark size={28} />
                <View style={styles.mobileBrandCopy}>
                  <Text style={[styles.mobileBrandName, { color: colors.textPrimary }]}>MAVORA</Text>
                  <Text style={[styles.mobileBrandCaption, { color: colors.textSecondary }]}>SELLER WORKSPACE</Text>
                </View>
              </View>
              <View
                style={[
                  styles.mobilePlanDot,
                  { backgroundColor: theme.accent },
                ]}
              />
            </View>
          ) : null}
          <View key={isDark ? "dark" : "light"} style={styles.routeContent}>
            {isLocked && !isPlanRoute(pathname) ? <PlanLockedScreen /> : children}
          </View>
        </View>
        {!isDesktop ? (
          <Modal
            animationType="slide"
            onRequestClose={() => setIsMenuOpen(false)}
            transparent
            visible={isMenuOpen}>
            <View style={styles.modalRoot}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close navigation menu"
                onPress={() => setIsMenuOpen(false)}
                style={StyleSheet.absoluteFill}
              />
              <View style={[styles.mobileDrawer, { backgroundColor: colors.surface }]}>{navigation}</View>
            </View>
          </Modal>
        ) : null}
      </View>
    </SellerWorkspaceContext.Provider>
  );
}

function SellerNavigation({
  pathname,
  plans,
  features,
  theme,
  isLoading,
  isRefreshing,
  errorMessage,
  onRefresh,
  onNavigate,
  onSignOut,
  unreadMessages,
  unreadNotifications,
}: {
  pathname: string;
  plans: SellerSubscriptionOverview[];
  features: ReadonlySet<string>;
  theme: SellerPlanTheme;
  isLoading: boolean;
  isRefreshing: boolean;
  errorMessage: string;
  onRefresh(): void;
  onNavigate(href: Href): void;
  onSignOut(): void;
  unreadMessages: number;
  unreadNotifications: number;
}) {
  const { colors } = useMavoraTheme();
  const visibleSections = navigationSections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.feature || features.has(item.feature),
      ),
    }))
    .filter((section) => section.items.length > 0);
  const planNames = [...new Set(plans.map((plan) => plan.planName))];
  const workspaceLabel =
    planNames.length === 0
      ? "No active plan"
      : planNames.length === 1
        ? planNames[0]
        : "Multiple plans";

  return (
    <View style={[styles.navigation, { backgroundColor: colors.surface }]}>
      <View style={styles.brandBlock}>
        <MavoraMark size={40} />
        <View style={styles.brandCopy}>
          <Text style={[styles.brandName, { color: colors.textPrimary }]}>MAVORA</Text>
          <Text style={[styles.brandCaption, { color: colors.textSecondary }]}>SELLER WORKSPACE</Text>
        </View>
      </View>

      <View
        style={[
          styles.workspaceCard,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.divider },
        ]}>
        <View style={[styles.workspaceIcon, { backgroundColor: colors.surface }]}>
          <Ionicons
            name="business-outline"
            size={18}
            color={theme.accent}
          />
        </View>
        <View style={styles.workspaceCopy}>
          <Text style={[styles.workspaceLabel, { color: colors.textSecondary }]}>CURRENT PLAN</Text>
          <Text numberOfLines={1} style={[styles.workspaceName, { color: colors.textPrimary }]}>
            {isLoading ? "Loading…" : workspaceLabel}
          </Text>
          {plans.length > 0 ? (
            <Text numberOfLines={1} style={[styles.workspaceStatus, { color: colors.textSecondary }]}>
              {plans.length} business{plans.length === 1 ? "" : "es"} ·{" "}
              {plans.map((plan) => formatPlanStatus(plan.status)).join(", ")}
            </Text>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={styles.navScroll}
        contentContainerStyle={styles.navScrollContent}
        showsVerticalScrollIndicator={false}>
        {visibleSections.map((section) => (
          <View key={section.title} style={styles.navSection}>
            <Text style={[styles.navSectionTitle, { color: colors.textSecondary }]}>{section.title}</Text>
            {section.items.map((item) => {
              const isActive = isActiveRoute(pathname, item.href);
              const showAdvanced =
                item.label === "Sales reports" &&
                (features.has("advanced_analytics") ||
                  features.has("multi_branch_reports"));
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isActive }}
                  onPress={() => onNavigate(item.href)}
                  style={({ pressed }) => [
                    styles.navItem,
                    isActive && {
                      backgroundColor: theme.accentLight,
                    },
                    pressed && styles.navItemPressed,
                  ]}>
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={isActive ? theme.accent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.navItemLabel,
                      { color: colors.textSecondary },
                      isActive && { color: theme.accent, fontWeight: "800" },
                    ]}>
                    {item.label}
                  </Text>
                  {item.label === "Messages" && unreadMessages > 0 ? (
                    <View style={styles.navBadge}>
                      <Text style={styles.navBadgeText}>
                        {unreadMessages > 9 ? "9+" : unreadMessages}
                      </Text>
                    </View>
                  ) : null}
                  {item.label === "Notifications" && unreadNotifications > 0 ? (
                    <View style={styles.navBadge}>
                      <Text style={styles.navBadgeText}>
                        {unreadNotifications > 9 ? "9+" : unreadNotifications}
                      </Text>
                    </View>
                  ) : null}
                  {showAdvanced ? (
                    <View
                      style={[
                        styles.advancedBadge,
                        { backgroundColor: theme.accentLight },
                      ]}>
                      <Text style={[styles.advancedBadgeText, { color: theme.accent }]}>
                        PRO
                      </Text>
                    </View>
                  ) : null}
                  {isActive ? (
                    <View
                      style={[styles.activeIndicator, { backgroundColor: theme.accent }]}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      {errorMessage ? (
        <View style={styles.planError}>
          <Text style={styles.planErrorText}>Plan features unavailable</Text>
          <Pressable
            accessibilityRole="button"
            disabled={isRefreshing}
            onPress={onRefresh}
            style={styles.planRetry}>
            {isRefreshing ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Text style={[styles.planRetryText, { color: theme.accent }]}>
                Retry
              </Text>
            )}
          </Pressable>
        </View>
      ) : plans.length > 0 ? (
        <View style={[styles.planDetails, { backgroundColor: colors.surfaceAlt }]}>
          <View style={styles.planDetailsHeading}>
            <Text style={[styles.planDetailsTitle, { color: colors.textPrimary }]}>Included in your plan</Text>
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : null}
          </View>
          {getPlanPerks(features).length ? (
            <View style={styles.perkList}>
              {getPlanPerks(features)
                .slice(0, 3)
                .map((label) => (
                  <View key={label} style={styles.perkRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={theme.accent}
                    />
                    <Text numberOfLines={1} style={[styles.perkText, { color: colors.textSecondary }]}>
                      {label}
                    </Text>
                  </View>
                ))}
            </View>
          ) : null}
          {plans.length === 1 &&
          plans[0].branchLimit !== null &&
          plans[0].productLimit !== null ? (
            <Text style={styles.planLimitText}>
              {formatLimit(plans[0].branchLimit, "branches")} ·{" "}
              {formatLimit(plans[0].productLimit, "products")}
            </Text>
          ) : null}
        </View>
      ) : !isLoading ? (
        <View style={styles.noPlanCard}>
          <Text style={styles.noPlanText}>
            Choose a plan to unlock workspace features.
          </Text>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => onNavigate("/subscription")}
        style={({ pressed }) => [
          styles.subscriptionButton,
          { backgroundColor: colors.surfaceAlt },
          pressed && styles.navItemPressed,
        ]}>
        <Ionicons name="card-outline" size={17} color={theme.accent} />
        <Text style={[styles.subscriptionButtonText, { color: theme.accent }]}>
          View subscription
        </Text>
        <Ionicons name="arrow-forward" size={14} color={theme.accent} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={onSignOut}
        style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={17} color={MavoraColors.danger} />
        <Text style={styles.logoutButtonText}>Log out</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => onNavigate("/market")}
        style={styles.marketButton}>
        <Ionicons
          name="storefront-outline"
          size={17}
          color={MavoraColors.textSecondary}
        />
        <Text style={[styles.marketButtonText, { color: colors.textSecondary }]}>Customer marketplace</Text>
      </Pressable>
    </View>
  );
}

function getPlanPerks(features: ReadonlySet<string>) {
  return [...features]
    .map((feature) => planFeatureLabels[feature])
    .filter((label): label is string => Boolean(label));
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: MavoraColors.background,
  },
  desktopSidebar: {
    width: 252,
    borderRightWidth: 1,
    borderRightColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  main: { flex: 1, minWidth: 0 },
  routeContent: { flex: 1, minHeight: 0 },
  navigation: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: Platform.OS === "web" ? 22 : 14,
    paddingBottom: 14,
    backgroundColor: "#FFFFFF",
  },
  brandBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 5,
    paddingBottom: 20,
  },
  brandMark: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
  },
  brandCopy: { gap: 2 },
  brandName: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  brandCaption: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.15,
  },
  workspaceCard: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 13,
    backgroundColor: "#FAF8F5",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  workspaceIcon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
  },
  workspaceCopy: { flex: 1, minWidth: 0, gap: 3 },
  workspaceLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.9,
  },
  workspaceName: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "800",
  },
  workspaceStatus: {
    color: MavoraColors.textSecondary,
    fontSize: 9,
    textTransform: "capitalize",
  },
  navScroll: { flex: 1, marginTop: 16 },
  navScrollContent: { paddingBottom: 12 },
  navSection: { marginBottom: 14 },
  navSectionTitle: {
    marginHorizontal: 10,
    marginBottom: 6,
    color: "#97908A",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  navItem: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginVertical: 2,
    paddingHorizontal: 11,
    borderRadius: 11,
  },
  navItemPressed: { opacity: 0.74 },
  navItemLabel: {
    flex: 1,
    color: "#5F5954",
    fontSize: 12,
    fontWeight: "600",
  },
  activeIndicator: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  navBadge: {
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.primary,
  },
  navBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },
  advancedBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
  },
  advancedBadgeText: { fontSize: 7, fontWeight: "900", letterSpacing: 0.4 },
  planDetails: {
    gap: 9,
    padding: 11,
    borderRadius: 13,
    backgroundColor: "#FAF8F5",
  },
  planDetailsHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  planDetailsTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 10,
    fontWeight: "800",
  },
  perkList: { gap: 5 },
  perkRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  perkText: {
    flex: 1,
    color: MavoraColors.textSecondary,
    fontSize: 9,
  },
  planLimitText: {
    color: MavoraColors.textSecondary,
    fontSize: 8,
    lineHeight: 13,
  },
  planError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 11,
    backgroundColor: "#FFF4F2",
  },
  planErrorText: {
    flex: 1,
    color: MavoraColors.danger,
    fontSize: 9,
    fontWeight: "700",
  },
  planRetry: { minWidth: 38, alignItems: "center", justifyContent: "center" },
  planRetryText: { fontSize: 10, fontWeight: "800" },
  noPlanCard: {
    padding: 11,
    borderRadius: 12,
    backgroundColor: "#FAF8F5",
  },
  noPlanText: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
  },
  subscriptionButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#F7F6F4",
  },
  subscriptionButtonText: { flex: 1, fontSize: 10, fontWeight: "800" },
  logoutButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#FFF1EF",
  },
  logoutButtonText: {
    color: MavoraColors.danger,
    fontSize: 10,
    fontWeight: "800",
  },
  marketButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 4,
    paddingHorizontal: 10,
  },
  marketButtonText: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    fontWeight: "700",
  },
  mobileHeader: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  menuButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#F7F5F2",
  },
  mobileBrand: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  mobileBrandCopy: { gap: 1 },
  mobileBrandName: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "900",
  },
  mobileBrandCaption: {
    color: MavoraColors.textSecondary,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 1.05,
  },
  mobilePlanDot: { width: 9, height: 9, borderRadius: 5 },
  modalRoot: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(25, 23, 21, 0.42)",
  },
  mobileDrawer: {
    width: 286,
    maxWidth: "86%",
    height: "100%",
    backgroundColor: "#FFFFFF",
  },
});
