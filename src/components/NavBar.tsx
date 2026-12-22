import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter, type Href } from "expo-router";
import { useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { MavoraLogo, MavoraMark } from "@/components/brand/mavora-logo";
import { MavoraColors } from "@/constants/theme";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";

export interface NavItemDef {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  route: Href;
}

export const NAV_ITEMS: NavItemDef[] = [
  {
    key: "Market",
    label: "Market",
    icon: "storefront-outline",
    activeIcon: "storefront",
    route: "/market",
  },
  {
    key: "Cart",
    label: "Cart",
    icon: "cart-outline",
    activeIcon: "cart",
    route: "/cart",
  },
  {
    key: "Orders",
    label: "Orders",
    icon: "receipt-outline",
    activeIcon: "receipt",
    route: "/orders",
  },
  {
    key: "Messages",
    label: "Messages",
    icon: "chatbubble-ellipses-outline",
    activeIcon: "chatbubble-ellipses",
    route: "/messages",
  },
  {
    key: "Favorites",
    label: "Favorites",
    icon: "heart-outline",
    activeIcon: "heart",
    route: "/favorites",
  },
  {
    key: "Profile",
    label: "Profile",
    icon: "person-outline",
    activeIcon: "person",
    route: "/profile",
  },
];

interface NavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isDesktop: boolean;
  isTablet?: boolean;
  isCompact?: boolean;
  onSettingsPress?: () => void;
  onNotificationsPress?: () => void;
  onBecomeSellerPress?: () => void;
}

const animateScale = (value: Animated.Value, toValue: number) => {
  Animated.spring(value, {
    toValue,
    speed: 28,
    bounciness: 10,
    useNativeDriver: Platform.OS !== "web",
  }).start();
};

function Badge({ count, tone = "primary" }: { count: number; tone?: "primary" | "danger" }) {
  if (count <= 0) return null;

  return (
    <View style={[styles.badge, tone === "danger" && styles.badgeDanger]}>
      <Text style={styles.badgeText}>{count > 9 ? "9+" : count}</Text>
    </View>
  );
}

function MobileNavItem({
  item,
  isActive,
  onPress,
  isCompact,
  badge = 0,
}: {
  item: NavItemDef;
  isActive: boolean;
  onPress: () => void;
  isCompact: boolean;
  badge?: number;
}) {
  const { colors } = useMavoraTheme();
  const [scale] = useState(() => new Animated.Value(1));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      onPressIn={() => animateScale(scale, 1.08)}
      onPressOut={() => animateScale(scale, 1)}
      style={({ pressed }) => [
        styles.mobileItem,
        isCompact && styles.mobileItemCompact,
        pressed && { opacity: 0.82 },
      ]}>
      <Animated.View
        style={[
          styles.mobileIconWrap,
          isCompact && styles.mobileIconWrapCompact,
          isActive && styles.mobileIconWrapActive,
          { transform: [{ scale }] },
        ]}>
        <Ionicons
          name={isActive ? item.activeIcon : item.icon}
          size={isCompact ? 18 : 20}
          color={isActive ? colors.primary : colors.textSecondary}
        />
        <Badge count={badge} />
      </Animated.View>
      <Text
        numberOfLines={1}
        style={[
          styles.mobileLabel,
          isCompact && styles.mobileLabelCompact,
          isActive && styles.mobileLabelActive,
        ]}>
        {item.label}
      </Text>
    </Pressable>
  );
}

/**
 * The marketplace navbar.
 *
 * Desktop: one top bar with the logo, the links and the actions.
 * Mobile: the same logo and actions in a top bar, and the same links in a
 * bottom tab bar with labels. Both sizes share the same colors, badges and
 * active state.
 */
export const NavBar = ({
  activeTab,
  setActiveTab,
  isDesktop,
  isTablet,
  isCompact = false,
  onNotificationsPress,
  onBecomeSellerPress,
}: NavBarProps) => {
  const router = useRouter();
  const { colors } = useMavoraTheme();
  const { user, role, canAccessSeller } = useAuth();
  const showSellerCta = !(user && (role === "admin" || role === "seller" || canAccessSeller));
  const { messages: unreadMessages, notifications: unreadNotifications, clearMessages, clearNotifications } =
    useUnreadBadges();
  const [marketScale] = useState(() => new Animated.Value(1));

  const openNotifications = () => {
    clearNotifications();
    if (onNotificationsPress) onNotificationsPress();
    else router.push(user ? "/notifications" : "/sign-in");
  };

  const openBecomeSeller = () => {
    if (onBecomeSellerPress) onBecomeSellerPress();
    else router.push(user ? "/apply-seller" : "/sign-up");
  };

  const navigateTo = (item: NavItemDef) => {
    setActiveTab(item.key);
    if (item.key === "Messages") clearMessages();
    router.replace(item.route);
  };

  if (isDesktop) {
    return (
      <View style={styles.desktopBar}>
        <View style={styles.desktopInner}>
          <Link href="/market" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="MAVORA marketplace">
              <MavoraLogo size={36} />
            </Pressable>
          </Link>

          <View style={styles.desktopLinks}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <Pressable
                  key={item.key}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: isActive }}
                  onPress={() => navigateTo(item)}
                  style={({ pressed }) => [
                    styles.desktopLink,
                    isActive && styles.desktopLinkActive,
                    pressed && { opacity: 0.75 },
                  ]}>
                  <Ionicons
                    name={isActive ? item.activeIcon : item.icon}
                    size={17}
                    color={isActive ? colors.primary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.desktopLinkLabel,
                      isActive && styles.desktopLinkLabelActive,
                    ]}>
                    {item.label}
                  </Text>
                  {item.key === "Messages" ? <Badge count={unreadMessages} /> : null}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.desktopActions}>
            {showSellerCta ? (
              <Pressable
                accessibilityRole="button"
                onPress={openBecomeSeller}
                style={({ pressed }) => [
                  styles.sellerButton,
                  pressed && { opacity: 0.85 },
                ]}>
                <Ionicons name="briefcase-outline" size={15} color={MavoraColors.secondary} />
                <Text style={styles.sellerButtonText}>Sell on MAVORA</Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ""}`}
              onPress={openNotifications}
              style={({ pressed }) => [
                styles.bellButton,
                pressed && { opacity: 0.7 },
              ]}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={colors.textPrimary}
              />
              <Badge count={unreadNotifications} tone="danger" />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  const leftItems = NAV_ITEMS.filter((item) =>
    ["Cart", "Orders", "Messages"].includes(item.key),
  );
  const rightItems = NAV_ITEMS.filter((item) =>
    ["Favorites", "Profile"].includes(item.key),
  );
  const marketItem = NAV_ITEMS[0];

  return (
    <View
      style={[
        styles.bottomBar,
        isTablet && styles.bottomBarTablet,
        isCompact && styles.bottomBarCompact,
      ]}>
      <View style={styles.bottomBarInner}>
        <View style={styles.bottomSide}>
          {leftItems.map((item) => (
            <MobileNavItem
              key={item.key}
              item={item}
              isActive={activeTab === item.key}
              onPress={() => navigateTo(item)}
              isCompact={isCompact}
              badge={item.key === "Messages" ? unreadMessages : 0}
            />
          ))}
        </View>

        <View style={styles.centerSpacer} />

        <View style={styles.bottomSide}>
          {rightItems.map((item) => (
            <MobileNavItem
              key={item.key}
              item={item}
              isActive={activeTab === item.key}
              onPress={() => navigateTo(item)}
              isCompact={isCompact}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ""}`}
            onPress={openNotifications}
            style={({ pressed }) => [
              styles.mobileItem,
              isCompact && styles.mobileItemCompact,
              pressed && { opacity: 0.82 },
            ]}>
            <View style={[styles.mobileIconWrap, isCompact && styles.mobileIconWrapCompact]}>
              <Ionicons
                name="notifications-outline"
                size={isCompact ? 18 : 20}
                color={colors.textPrimary}
              />
              <Badge count={unreadNotifications} tone="danger" />
            </View>
            <Text
              numberOfLines={1}
              style={[styles.mobileLabel, isCompact && styles.mobileLabelCompact]}>
              Alerts
            </Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={marketItem.label}
          accessibilityState={{ selected: activeTab === marketItem.key }}
          onPress={() => navigateTo(marketItem)}
          onPressIn={() => animateScale(marketScale, 0.92)}
          onPressOut={() => animateScale(marketScale, 1)}
          style={({ pressed }) => [
            styles.centerButton,
            isCompact && styles.centerButtonCompact,
            pressed && { opacity: 0.92 },
          ]}>
          <Animated.View
            style={[
              styles.centerFace,
              isCompact && styles.centerFaceCompact,
              { transform: [{ scale: marketScale }] },
            ]}>
            <Ionicons
              name={activeTab === marketItem.key ? marketItem.activeIcon : marketItem.icon}
              size={isCompact ? 22 : 26}
              color="#FFFFFF"
            />
          </Animated.View>
          <Text style={[styles.centerLabel, isCompact && styles.centerLabelCompact]}>
            Market
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

/**
 * Compact top bar for phones and small tablets.
 * It carries the logo and the notification bell, so the bottom bar can stay
 * clean with only the main links.
 */
export function MobileAppBar() {
  const router = useRouter();
  const { colors } = useMavoraTheme();
  const { user } = useAuth();

  return (
    <View style={styles.appBar}>
      <Link href="/market" asChild>
        <Pressable accessibilityRole="link" accessibilityLabel="MAVORA marketplace">
          <MavoraLogo size={30} />
        </Pressable>
      </Link>

      <View style={styles.appBarActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open your profile"
          onPress={() => router.push(user ? "/profile" : "/sign-in")}
          style={({ pressed }) => [styles.appBarAvatar, pressed && { opacity: 0.7 }]}>
          {user ? (
            <Text style={[styles.appBarAvatarText, { color: colors.primary }]}>
              {(user.email ?? "U").trim().charAt(0).toUpperCase()}
            </Text>
          ) : (
            <MavoraMark size={30} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -3,
    right: -6,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.primary,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  badgeDanger: { backgroundColor: MavoraColors.danger },
  badgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },

  // Desktop top bar
  desktopBar: {
    backgroundColor: "rgba(255,255,255,0.97)",
    borderBottomWidth: 1,
    borderBottomColor: "#EFE8E1",
    zIndex: 50,
    ...Platform.select({
      web: {
        position: "sticky",
        top: 0,
        boxShadow: "0px 6px 24px rgba(35, 32, 29, 0.05)",
      },
    }),
  },
  desktopInner: {
    width: "100%",
    maxWidth: 1280,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    paddingHorizontal: 28,
    paddingVertical: 11,
  },
  desktopLinks: { flexDirection: "row", alignItems: "center", gap: 4 },
  desktopLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingHorizontal: 11,
    borderRadius: 12,
  },
  desktopLinkActive: { backgroundColor: "#FFF1E9" },
  desktopLinkLabel: {
    color: "#6F6863",
    fontSize: 12.5,
    fontWeight: "700",
  },
  desktopLinkLabelActive: { color: MavoraColors.primary, fontWeight: "800" },
  desktopActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  sellerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCD4CB",
    backgroundColor: "#FFFFFF",
  },
  sellerButtonText: {
    color: MavoraColors.secondary,
    fontSize: 12.5,
    fontWeight: "800",
  },
  bellButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EFE8E1",
    backgroundColor: "#FFFFFF",
  },

  // Mobile top bar
  appBar: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EFE8E1",
    backgroundColor: "rgba(255,255,255,0.97)",
    zIndex: 30,
  },
  appBarActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  appBarIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EFE8E1",
    backgroundColor: "#FFFFFF",
  },
  appBarAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF1E9",
    overflow: "hidden",
  },
  appBarAvatarText: {
    color: MavoraColors.primary,
    fontSize: 14,
    fontWeight: "900",
  },

  // Mobile bottom bar
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 7,
    paddingBottom: Platform.OS === "ios" ? 22 : 8,
    paddingHorizontal: 6,
    borderTopWidth: 1,
    borderTopColor: "#EFE8E1",
    backgroundColor: "#FFFFFF",
    zIndex: 40,
    ...Platform.select({
      web: { boxShadow: "0px -8px 28px rgba(35, 32, 29, 0.08)" },
      default: { elevation: 14 },
    }),
  },
  bottomBarTablet: {
    width: "92%",
    maxWidth: 620,
    left: "auto",
    right: "auto",
    bottom: 14,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#EFE8E1",
    paddingBottom: 10,
  },
  bottomBarCompact: { paddingTop: 4, paddingBottom: Platform.OS === "ios" ? 16 : 5 },
  bottomBarInner: {
    flexDirection: "row",
    alignItems: "center",
    height: 56,
    position: "relative",
  },
  bottomSide: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  centerSpacer: { width: 68, flexShrink: 0 },
  mobileItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minHeight: 50,
  },
  mobileItemCompact: { minHeight: 44 },
  mobileIconWrap: {
    width: 44,
    height: 30,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mobileIconWrapCompact: { width: 38, height: 26, borderRadius: 10 },
  mobileIconWrapActive: { backgroundColor: "#FFF1E9" },
  mobileLabel: {
    color: "#8A817A",
    fontSize: 9.5,
    fontWeight: "700",
  },
  mobileLabelCompact: { fontSize: 8.5 },
  mobileLabelActive: { color: MavoraColors.primary, fontWeight: "800" },
  centerButton: {
    position: "absolute",
    left: "50%",
    top: -24,
    marginLeft: -34,
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: "#FFFFFF",
    zIndex: 2,
  },
  centerButtonCompact: {
    top: -18,
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
  },
  centerFace: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.primary,
    ...Platform.select({
      web: { boxShadow: "0px 8px 20px rgba(232, 98, 44, 0.36)" },
      default: {
        shadowColor: "#E8622C",
        shadowOpacity: 0.36,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 8,
      },
    }),
  },
  centerFaceCompact: { width: 48, height: 48, borderRadius: 24 },
  centerLabel: {
    position: "absolute",
    bottom: -14,
    color: MavoraColors.primary,
    fontSize: 9,
    fontWeight: "800",
  },
  centerLabelCompact: { bottom: -12, fontSize: 8 },
});
