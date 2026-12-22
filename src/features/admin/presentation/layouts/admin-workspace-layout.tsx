import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useState, type PropsWithChildren } from "react";
import {
  Modal,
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
import { ThemeModePicker } from "@/features/shared/presentation/components/theme-mode-picker";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";
import {
  fetchAdminApplications,
  fetchAdminSubscriptionPayments,
} from "@/features/admin/presentation/controllers/admin.controller";

type NavItem = {
  label: string;
  href: Href;
  icon: keyof typeof Ionicons.glyphMap;
};

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "MONITOR",
    items: [
      { label: "Overview", href: "/admin-dashboard", icon: "grid-outline" },
      { label: "Orders", href: "/admin-orders", icon: "receipt-outline" },
      { label: "Subscriptions", href: "/subscriptions", icon: "card-outline" },
      { label: "Notifications", href: "/admin-notifications", icon: "notifications-outline" },
    ],
  },
  {
    title: "MANAGE",
    items: [
      { label: "Businesses", href: "/businesses", icon: "storefront-outline" },
      { label: "Applications", href: "/applications", icon: "document-text-outline" },
      { label: "Sellers", href: "/sellers", icon: "people-circle-outline" },
      { label: "Categories", href: "/categories", icon: "pricetags-outline" },
      { label: "Reviews", href: "/admin-reviews", icon: "star-outline" },
      { label: "Staff", href: "/staff", icon: "briefcase-outline" },
      { label: "Users", href: "/users", icon: "people-outline" },
    ],
  },
];

function isActive(pathname: string, href: Href) {
  const route = String(href);
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function AdminWorkspaceLayout({ children }: PropsWithChildren) {
  const { colors, isDark } = useMavoraTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === "web" && width >= 1024;
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [pendingPayments, setPendingPayments] = useState(0);
  const { user, signOut } = useAuth();
  const { notifications: unreadNotifications } = useUnreadBadges();
  const userId = user?.id;

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await signOut();
    router.replace("/");
  };

  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([fetchAdminApplications(), fetchAdminSubscriptionPayments()])
      .then(([applications, payments]) => {
        if (!active) return;
        setPendingApplications(
          applications.filter((item) => item.status === "pending").length,
        );
        setPendingPayments(
          payments.filter((item) => item.status === "pending").length,
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [userId, pathname]);

  const navigate = (href: Href) => {
    setIsMenuOpen(false);
    router.replace(href);
  };

  const navigation = (
    <View style={[styles.navigation, { backgroundColor: colors.surface }]}>
      <View style={styles.brandBlock}>
        <View style={[styles.brandMark, { backgroundColor: colors.admin }]}>
          <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
        </View>
        <View style={styles.brandCopy}>
          <Text style={[styles.brandName, { color: colors.textPrimary }]}>MAVORA</Text>
          <Text style={[styles.brandCaption, { color: colors.textSecondary }]}>ADMIN CONSOLE</Text>
        </View>
      </View>

      {user ? (
        <View style={[styles.accountCard, { backgroundColor: colors.surfaceAlt }]}>
          <View style={[styles.accountAvatar, { backgroundColor: colors.admin }]}>
            <Ionicons name="person" size={15} color="#FFFFFF" />
          </View>
          <View style={styles.accountCopy}>
            <Text style={[styles.accountRole, { color: colors.textPrimary }]}>Administrator</Text>
            <Text style={[styles.accountEmail, { color: colors.textSecondary }]} numberOfLines={1}>
              {user.email ?? "Signed in"}
            </Text>
          </View>
        </View>
      ) : null}

      <ScrollView
        style={styles.navScroll}
        contentContainerStyle={styles.navScrollContent}
        showsVerticalScrollIndicator={false}>
        {NAV_SECTIONS.map((section) => (
          <View key={section.title} style={styles.navSection}>
            <Text style={styles.navSectionTitle}>{section.title}</Text>
            {section.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => navigate(item.href)}
                style={({ pressed }) => [
                  styles.navItem,
                  active && styles.navItemActive,
                  pressed && styles.navItemPressed,
                ]}>
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={active ? colors.admin : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.navItemLabel,
                    { color: colors.textSecondary },
                    active && { color: colors.admin, fontWeight: "800" },
                  ]}>
                  {item.label}
                </Text>
                {item.label === "Applications" && pendingApplications > 0 ? (
                  <View style={styles.navBadge}>
                    <Text style={styles.navBadgeText}>
                      {pendingApplications > 9 ? "9+" : pendingApplications}
                    </Text>
                  </View>
                ) : null}
                {item.label === "Subscriptions" && pendingPayments > 0 ? (
                  <View style={styles.navBadge}>
                    <Text style={styles.navBadgeText}>
                      {pendingPayments > 9 ? "9+" : pendingPayments}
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
                  {active ? <View style={styles.activeDot} /> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <ThemeModePicker title="Admin theme" accent={colors.admin} />

      <Pressable
        accessibilityRole="button"
        onPress={() => void handleSignOut()}
        style={styles.logoutButton}>
        <Ionicons name="log-out-outline" size={17} color={MavoraColors.danger} />
        <Text style={styles.logoutButtonText}>Log out</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => navigate("/market")}
        style={styles.marketButton}>
        <Ionicons name="storefront-outline" size={17} color={MavoraColors.textSecondary} />
        <Text style={styles.marketButtonText}>Customer marketplace</Text>
      </Pressable>
    </View>
  );

  return (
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
              accessibilityLabel="Open admin navigation menu"
              onPress={() => setIsMenuOpen(true)}
              style={[styles.menuButton, { backgroundColor: colors.surfaceAlt }]}>
              <Ionicons name="menu-outline" size={25} color={colors.textPrimary} />
            </Pressable>
            <View style={styles.mobileBrand}>
              <Text style={[styles.mobileBrandName, { color: colors.textPrimary }]}>MAVORA</Text>
              <Text style={[styles.mobileBrandCaption, { color: colors.textSecondary }]}>ADMIN CONSOLE</Text>
            </View>
            <View style={[styles.mobileDot, { backgroundColor: colors.admin }]} />
          </View>
        ) : null}
        <View key={isDark ? "dark" : "light"} style={styles.routeContent}>
          {children}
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
            <View style={[styles.mobileDrawer, { backgroundColor: colors.surface }]}>
              {navigation}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close navigation menu"
                onPress={() => setIsMenuOpen(false)}
                style={[styles.drawerClose, { backgroundColor: colors.surfaceAlt }]}>
                <Ionicons name="close" size={18} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: "row", backgroundColor: MavoraColors.background },
  desktopSidebar: {
    width: 232,
    borderRightWidth: 1,
    borderRightColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  main: { flex: 1, minWidth: 0 },
  routeContent: { flex: 1, minHeight: 0 },
  navigation: { flex: 1, paddingHorizontal: 14, paddingTop: Platform.OS === "web" ? 20 : 14, paddingBottom: 14, backgroundColor: "#FFFFFF" },
  brandBlock: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 6, paddingBottom: 14 },
  brandMark: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 12 },
  brandCopy: { gap: 2 },
  brandName: { color: MavoraColors.textPrimary, fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  brandCaption: { color: MavoraColors.textSecondary, fontSize: 8, fontWeight: "800", letterSpacing: 1.1 },
  accountCard: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 10, padding: 9, borderRadius: 12 },
  accountAvatar: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 9 },
  accountCopy: { flex: 1, minWidth: 0, gap: 1 },
  accountRole: { fontSize: 11, fontWeight: "800" },
  accountEmail: { fontSize: 9, fontWeight: "600" },
  navScroll: { flex: 1, marginTop: 8 },
  navScrollContent: { paddingBottom: 12 },
  navSection: { marginBottom: 12 },
  navSectionTitle: { marginHorizontal: 10, marginBottom: 6, color: "#97908A", fontSize: 9, fontWeight: "800", letterSpacing: 1.1 },
  navItem: { minHeight: 40, flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 2, paddingHorizontal: 10, borderRadius: 10 },
  navItemActive: { backgroundColor: "#E8EBF5" },
  navItemPressed: { opacity: 0.74 },
  navItemLabel: { flex: 1, color: "#5F5954", fontSize: 12, fontWeight: "600" },
  navItemLabelActive: { color: MavoraColors.admin, fontWeight: "800" },
  activeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: MavoraColors.admin },
  navBadge: { minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: MavoraColors.primary },
  navBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  logoutButton: { minHeight: 38, flexDirection: "row", alignItems: "center", gap: 9, marginTop: 8, paddingHorizontal: 10, borderRadius: 10, backgroundColor: "#FFF1EF" },
  logoutButtonText: { color: MavoraColors.danger, fontSize: 10, fontWeight: "800" },
  marketButton: { minHeight: 38, flexDirection: "row", alignItems: "center", gap: 9, marginTop: 8, paddingHorizontal: 10 },
  marketButtonText: { color: MavoraColors.textSecondary, fontSize: 10, fontWeight: "700" },
  mobileHeader: { height: 56, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: MavoraColors.divider, backgroundColor: "#FFFFFF" },
  menuButton: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: "#F7F5F2" },
  mobileBrand: { flex: 1, gap: 1 },
  mobileBrandName: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: "900" },
  mobileBrandCaption: { color: MavoraColors.textSecondary, fontSize: 7, fontWeight: "800", letterSpacing: 1.05 },
  mobileDot: { width: 9, height: 9, borderRadius: 5 },
  modalRoot: { flex: 1, flexDirection: "row", backgroundColor: "rgba(25, 23, 21, 0.42)" },
  mobileDrawer: { width: 278, maxWidth: "86%", height: "100%", backgroundColor: "#FFFFFF" },
  drawerClose: { position: "absolute", top: 14, right: 12, width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 10 },
});