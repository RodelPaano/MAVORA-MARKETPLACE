import { MavoraColors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { MavoraLogo } from "@/components/brand/mavora-logo";
import { useUnreadBadges } from "@/features/shared/presentation/unread-badges";

interface GuestMarketplaceHeaderProps {
  isDesktop: boolean;
  isTablet?: boolean;
  isCompact?: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClearQuery: () => void;
  onSettingsPress?: () => void;
  onNotificationsPress?: () => void;
  onBecomeSellerPress?: () => void;
}

export const GuestMarketplaceHeader = ({
  isDesktop,
  isTablet,
  isCompact = false,
  query,
  onQueryChange,
  onClearQuery,
  onSettingsPress,
  onNotificationsPress,
  onBecomeSellerPress,
}: GuestMarketplaceHeaderProps) => {
  const { notifications: unreadNotifications, clearNotifications } = useUnreadBadges();

  return (
    <View
      style={[
        styles.container,
        isTablet && styles.containerTablet,
        isDesktop && styles.containerDesktop,
        isCompact && styles.containerCompact,
      ]}>
      {/* Top Title & Settings Row */}
      <View style={styles.topRow}>
        {isDesktop ? (
          <Text style={styles.title}>MARKETPLACE</Text>
        ) : (
          <MavoraLogo size={isCompact ? 32 : 38} />
        )}
        {!isDesktop ? (
          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ""}`}
              onPress={() => {
                clearNotifications();
                onNotificationsPress?.();
              }}
              style={({ pressed }) => [
                styles.bellButton,
                isCompact && styles.bellButtonCompact,
                pressed && { opacity: 0.7 },
              ]}>
              <Ionicons
                name="notifications-outline"
                size={isCompact ? 17 : 19}
                color={MavoraColors.textPrimary}
              />
              {unreadNotifications > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        ) : null}
      </View>
      {!isDesktop ? (
        <Text
          style={[
            styles.title,
            styles.mobilePageTitle,
            isCompact && styles.mobilePageTitleCompact,
          ]}>
          MARKETPLACE
        </Text>
      ) : null}

      {/* Search Bar & Become a Seller CTA */}
      <View
        style={[
          styles.actionRow,
          isDesktop && styles.actionRowDesktop,
          isCompact && styles.actionRowCompact,
        ]}>
        {/* Search Input Box */}
        <View style={[styles.searchBox, isCompact && styles.searchBoxCompact]}>
          <Ionicons
            name="search-outline"
            size={isCompact ? 16 : 18}
            color={MavoraColors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={onQueryChange}
            placeholder="Search products, businesses..."
            placeholderTextColor="#94A3B8"
            style={[styles.searchInput, isCompact && styles.searchInputCompact]}
            returnKeyType="search"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={onClearQuery}
              hitSlop={8}
              style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </Pressable>
          ) : null}
        </View>

                  {!isDesktop ? (
            <Pressable
            onPress={onBecomeSellerPress}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.becomeSellerBtn,
              isCompact && styles.becomeSellerBtnCompact,
              pressed && { opacity: 0.85 },
            ]}>
            <Text
              style={[
                styles.becomeSellerText,
                isCompact && styles.becomeSellerTextCompact,
              ]}>
              Apply as a seller
            </Text>
            <Ionicons
              name="arrow-forward"
              size={isCompact ? 12 : 14}
              color={MavoraColors.secondary}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 14,
    backgroundColor: MavoraColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE8E2",
  },
  containerTablet: {
    maxWidth: 900,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  containerDesktop: {
    maxWidth: 1280,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 32,
    paddingTop: 24,
  },
  containerCompact: {
    paddingHorizontal: 16,
    paddingTop: 9,
    paddingBottom: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#EEE8E2",
    backgroundColor: "#FFFFFF",
  },
  bellButtonCompact: { width: 34, height: 34, borderRadius: 17 },
  bellBadge: {
    position: "absolute",
    top: -3,
    right: -4,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MavoraColors.danger,
    borderWidth: 1.5,
    borderColor: "#FFFFFF",
  },
  bellBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800" },
  brandLockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  brandLockupCompact: { gap: 4 },
  brandIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#6467E9",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0px 4px 10px rgba(100, 103, 233, 0.24)",
  },
  brandIconBadgeCompact: {
    width: 34,
    height: 34,
    borderRadius: 11,
  },
  brandIconText: {
    fontSize: 25,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -3,
  },
  brandIconTextCompact: { fontSize: 21 },
  brandName: {
    fontSize: 21,
    fontWeight: "900",
    color: MavoraColors.textPrimary,
    letterSpacing: 0.2,
  },
  brandNameCompact: { fontSize: 18 },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: MavoraColors.textPrimary,
    letterSpacing: -0.8,
  },
  mobilePageTitle: {
    marginBottom: 10,
    fontSize: 19,
  },
  mobilePageTitleCompact: { marginBottom: 7, fontSize: 17 },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EEE8E2",
    boxShadow: "0px 3px 8px rgba(35, 32, 29, 0.05)",
  },
  settingsBtnCompact: { width: 36, height: 36, borderRadius: 18 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  actionRowDesktop: {
    gap: 14,
  },
  actionRowCompact: { gap: 7 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAE4DE",
    paddingHorizontal: 16,
    height: 46,
    boxShadow: "0px 5px 16px rgba(35, 32, 29, 0.055)",
  },
  searchBoxCompact: {
    minHeight: 40,
    height: 40,
    paddingHorizontal: 10,
    borderRadius: 13,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: MavoraColors.textPrimary,
    paddingVertical: 0,
  },
  searchInputCompact: { fontSize: 12 },
  clearBtn: {
    padding: 4,
  },
  becomeSellerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    flexShrink: 0,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCD4CB",
  },
  becomeSellerBtnCompact: {
    paddingHorizontal: 9,
    height: 40,
    borderRadius: 10,
  },
  becomeSellerText: {
    color: MavoraColors.secondary,
    fontSize: 12,
    fontWeight: "800",
  },
  becomeSellerTextCompact: { fontSize: 10 },
});
