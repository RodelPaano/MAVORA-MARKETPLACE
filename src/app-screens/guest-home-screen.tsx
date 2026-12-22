import { GuestCategoryChips } from "@/components/guest/GuestCategoryChips";
import { GuestMarketplaceHeader } from "@/components/guest/GuestMarketplaceHeader";
import { NavBar } from "@/components/NavBar";
import { ProductCard } from "@/components/ProductCard";
import {
  createMediaScrollTracker,
  MediaScrollContext,
} from "@/components/product-media-visibility";
import { MavoraColors } from "@/constants/theme";
import { logger } from "@/core/logger";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { useMarketplace } from "@/features/marketplace/presentation/use-marketplace";
import { guestHomeStyles } from "@/styles/guest-home.styles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

const fallbackCategories = [
  { id: "other", name: "Other" },
  { id: "bakery", name: "Bakery" },
  { id: "seafood", name: "Seafood" },
  { id: "meat", name: "Meat" },
  { id: "beverages", name: "Beverages" },
];

const styles = StyleSheet.create({
  popularSection: { marginBottom: 18 },
  popularHeader: { marginBottom: 10 },
  popularTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  popularTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  popularCaption: {
    marginTop: 2,
    color: MavoraColors.textSecondary,
    fontSize: 11,
  },
  popularRow: { gap: 12, paddingRight: 8, paddingBottom: 2 },
});

export default function GuestHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { width, height } = useWindowDimensions();

  // Responsive Breakpoints
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = !isDesktop && (width < 520 || height < 720);
  // Responsive Grid Columns
  const numColumns = isDesktop ? 4 : isTablet ? 3 : 2;
  const gap = isCompact ? 12 : 16;
  const containerWidth = Math.min(
    width,
    isDesktop ? 1280 : isTablet ? 900 : width,
  );
  const horizontalPadding = isDesktop ? 64 : 40;
  const cardWidth = Math.floor(
    (containerWidth - horizontalPadding - (numColumns - 1) * gap) / numColumns,
  );

  const mediaScrollTracker = useMemo(() => createMediaScrollTracker(), []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [activeTab, setActiveTab] = useState("Market");
  const [refreshing, setRefreshing] = useState(false);

  const {
    categories: marketplaceCategories,
    products,
    popularProducts,
    isLoading,
    error,
    reload,
  } = useMarketplace(
    {
      categories: fallbackCategories,
      businesses: [],
      products: [],
    },
    user?.id,
  );

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
  }, []);

  const handleCategorySelect = useCallback((categoryId: string) => {
    setCategory(categoryId);
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } catch (err) {
      logger.error("Failed to refresh marketplace data", { error: err });
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  const handleBecomeSeller = () => {
    router.push(user ? "/apply-seller" : "/sign-up");
  };

  const handleSettings = () => {
    if (Platform.OS === "web") {
      alert("Settings clicked");
    } else {
      Alert.alert("Settings", "Marketplace preferences");
    }
  };

  const handleNotifications = () => {
    router.push(user ? "/notifications" : "/sign-in");
  };

  const categoryOptions = useMemo(
    () => [
      { id: "all", name: "All" },
      ...marketplaceCategories,
    ],
    [marketplaceCategories],
  );

  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      if (product.price === null) return false;

      const matchesCategory =
        category === "all" ||
        (product.category_id &&
          product.category_id.toLowerCase() === category.toLowerCase());

      const productText = `${product.name} ${product.businesses?.business_name ?? ""}`.toLowerCase();
      const matchesQuery = !query.trim() || productText.includes(query.toLowerCase());

      return matchesCategory && matchesQuery;
    });
  }, [category, products, query]);

  const popularVisible = useMemo(
    () =>
      category === "all" && !query.trim()
        ? popularProducts.filter((product) => product.price !== null).slice(0, 10)
        : [],
    [category, popularProducts, query],
  );
  const popularCardWidth = isCompact ? 132 : isTablet ? 156 : 164;

  return (
    <View style={guestHomeStyles.pageShell}>
      {/* Desktop Top Navigation Bar */}
      {isDesktop ? (
        <NavBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDesktop={true}
          isCompact={isCompact}
          onSettingsPress={handleSettings}
          onNotificationsPress={handleNotifications}
          onBecomeSellerPress={handleBecomeSeller}
        />
      ) : null}

      {/* Marketplace Header: Title, Settings Cog, Search, Become a Seller */}
      <GuestMarketplaceHeader
        isDesktop={isDesktop}
        isTablet={isTablet}
        isCompact={isCompact}
        query={query}
        onQueryChange={handleSearch}
        onClearQuery={() => {
          setQuery("");
          handleSearch("");
        }}
        onSettingsPress={handleSettings}
        onNotificationsPress={handleNotifications}
        onBecomeSellerPress={handleBecomeSeller}
      />

      {/* Horizontal Category Chips Row */}
      <GuestCategoryChips
        options={categoryOptions}
        selectedCategory={category}
        onSelect={handleCategorySelect}
        isDesktop={isDesktop}
        isCompact={isCompact}
      />

      {/* Main Scrollable Product Area */}
      <MediaScrollContext.Provider value={mediaScrollTracker}>
      <ScrollView
        onScroll={(event) =>
          mediaScrollTracker.setScrollY(event.nativeEvent.contentOffset.y)
        }
        scrollEventThrottle={100}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          guestHomeStyles.scrollContent,
          isTablet && guestHomeStyles.tabletScrollContent,
          isDesktop && guestHomeStyles.desktopScrollContent,
          isCompact && guestHomeStyles.compactScrollContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || isLoading}
            onRefresh={handleRefresh}
            tintColor={MavoraColors.primary}
          />
        }>
        {/* Popular today: products ordered most in the last 24 hours */}
        {popularVisible.length > 0 ? (
          <View style={styles.popularSection}>
            <View style={styles.popularHeader}>
              <View style={styles.popularTitleRow}>
                <Ionicons name="flame" size={17} color={MavoraColors.primary} />
                <Text style={styles.popularTitle}>Popular today</Text>
              </View>
              <Text style={styles.popularCaption}>Most ordered in the last 24 hours</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.popularRow}>
              {popularVisible.map((product) => (
                <ProductCard
                  key={`popular-${product.id}`}
                  product={product}
                  cardWidth={popularCardWidth}
                  isCompact={isCompact}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Products Counter Row */}
        <View
          style={[
            guestHomeStyles.countRow,
            isCompact && guestHomeStyles.compactCountRow,
          ]}>
          <Text
            style={[
              guestHomeStyles.countText,
              isCompact && guestHomeStyles.compactCountText,
            ]}>
            {visibleProducts.length} {visibleProducts.length === 1 ? "product" : "products"} found
          </Text>
          {category !== "all" ? (
            <Text style={guestHomeStyles.filterBadgeText}>
              Filtered by: {categoryOptions.find((c) => c.id === category)?.name ?? category}
            </Text>
          ) : null}
        </View>

        {/* Loading / Empty / Grid States */}
        {isLoading && products.length === 0 ? (
          <View style={guestHomeStyles.loadingContainer}>
            <ActivityIndicator size="large" color={MavoraColors.primary} />
          </View>
        ) : visibleProducts.length === 0 ? (
          <View style={guestHomeStyles.emptyState}>
            <Ionicons name="search-outline" size={42} color="#CBD5E1" />
            <Text style={guestHomeStyles.emptyText}>
              {query.trim() || category !== "all"
                ? "No products match your filters"
                : error
                  ? "Products could not be loaded"
                  : "No products available yet"}
            </Text>
            <Text style={guestHomeStyles.emptySubtext}>
              {query.trim() || category !== "all"
                ? "Try a different search term or category"
                : error
                  ? "Pull down to try again"
                  : "Check back soon for new products"}
            </Text>
          </View>
        ) : (
          <View
            style={[
              guestHomeStyles.productGrid,
              isCompact && guestHomeStyles.compactProductGrid,
            ]}>
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cardWidth={cardWidth}
                  isCompact={isCompact}
              />
            ))}
          </View>
        )}

        {/* Error Alert Card */}
        {error && (
          <View style={guestHomeStyles.errorCard}>
            <Text style={guestHomeStyles.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>
      </MediaScrollContext.Provider>

      {/* Mobile & Tablet Bottom Navigation Bar */}
      {!isDesktop ? (
        <NavBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDesktop={false}
          isTablet={isTablet}
          isCompact={isCompact}
          onNotificationsPress={handleNotifications}
        />
      ) : null}
    </View>
  );
}
