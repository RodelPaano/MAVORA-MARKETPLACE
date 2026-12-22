import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { ProductCard, type ProductItem } from "@/components/ProductCard";
import { FavoriteStoreButton } from "@/core/widgets/favorite-store-button";
import { MavoraColors } from "@/constants/theme";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  FavoriteStoreItem,
  fetchFavoriteProducts,
  fetchFavoriteStores,
} from "@/features/favorites/presentation/controllers/favorites.controller";

export default function FavoritesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [tab, setTab] = useState<"products" | "stores">("products");
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<FavoriteStoreItem[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(user?.id));
  const [error, setError] = useState<string | null>(null);

  const userId = user?.id;

  const load = useCallback(async () => {
    if (!userId) {
      setProducts([]);
      setStores([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [productRows, storeRows] = await Promise.all([
        fetchFavoriteProducts(userId),
        fetchFavoriteStores(userId),
      ]);
      setProducts(productRows);
      setStores(storeRows);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load your favorites.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const handleProductFavoriteChange = useCallback(
    (productId: string, isFavorite: boolean) => {
      if (!isFavorite) {
        setProducts((prev) => prev.filter((item) => item.id !== productId));
      }
    },
    [],
  );

  const handleStoreFavoriteChange = useCallback(
    (businessId: string, isFavorite: boolean) => {
      if (!isFavorite) {
        setStores((prev) => prev.filter((item) => item.id !== businessId));
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const renderProducts = () => {
    if (isLoading && products.length === 0) {
      return (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.loadingText}>Loading your favorites…</Text>
        </View>
      );
    }
    if (products.length === 0 && !error) {
      return (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={32} color={MavoraColors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No favorite products yet</Text>
          <Text style={styles.emptyCopy}>
            Tap the heart on any product card to save it here.
          </Text>
          <Link href="/market" asChild>
            <Pressable style={styles.browseButton}>
              <Text style={styles.browseButtonText}>Explore the marketplace</Text>
            </Pressable>
          </Link>
        </View>
      );
    }
    return (
      <View style={styles.grid}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onFavoriteChange={handleProductFavoriteChange}
          />
        ))}
      </View>
    );
  };

  const renderStores = () => {
    if (isLoading && stores.length === 0) {
      return (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.loadingText}>Loading your saved stores…</Text>
        </View>
      );
    }
    if (stores.length === 0 && !error) {
      return (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="storefront-outline" size={32} color={MavoraColors.primary} />
          </View>
          <Text style={styles.emptyTitle}>No favorite stores yet</Text>
          <Text style={styles.emptyCopy}>
            Tap the heart on a store page to save it here.
          </Text>
          <Link href="/market" asChild>
            <Pressable style={styles.browseButton}>
              <Text style={styles.browseButtonText}>Explore the marketplace</Text>
            </Pressable>
          </Link>
        </View>
      );
    }
    return (
      <View style={styles.storeGrid}>
        {stores.map((store) => (
          <View key={store.id} style={styles.storeCardWrapper}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/(marketplace)/store/${store.id}`)}
              style={styles.storeCard}>
              {store.logo_url ? (
                <Image source={{ uri: store.logo_url }} style={styles.storeLogo} />
              ) : (
                <View style={styles.storeLogoPlaceholder}>
                  <Ionicons name="storefront" size={22} color={MavoraColors.primary} />
                </View>
              )}
              <View style={styles.storeInfo}>
                <Text numberOfLines={1} style={styles.storeName}>
                  {store.business_name}
                </Text>
                {store.business_type ? (
                  <Text numberOfLines={1} style={styles.storeType}>
                    {store.business_type}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={16} color={MavoraColors.textSecondary} />
            </Pressable>
            <FavoriteStoreButton
              businessId={store.id}
              size={18}
              style={styles.storeFavoriteBtn}
              onChange={(isFavorite) => handleStoreFavoriteChange(store.id, isFavorite)}
            />
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void load()}
            tintColor={MavoraColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/market");
          }}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={17} color={MavoraColors.textSecondary} />
          <Text style={styles.backLinkText}>Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>SAVED FOR LATER</Text>
        <Text style={styles.title}>Favorites</Text>
        <Text style={styles.intro}>
          Products and stores you saved. Tap a card to open it again.
        </Text>

        {error ? (
          <View style={styles.errorCard}>
            <Ionicons name="alert-circle-outline" size={20} color={MavoraColors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => void load()} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {isDesktop ? (
          <View style={styles.desktopColumns}>
            <View style={styles.desktopColumn}>
              <Text style={styles.columnTitle}>Products</Text>
              {renderProducts()}
            </View>
            <View style={styles.desktopColumn}>
              <Text style={styles.columnTitle}>Stores</Text>
              {renderStores()}
            </View>
          </View>
        ) : (
          <>
            <View style={styles.tabRow}>
              {(["products", "stores"] as const).map((item) => {
                const isActive = tab === item;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => setTab(item)}
                    style={[styles.tab, isActive && styles.tabActive]}>
                    <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                      {item === "products" ? "Products" : "Stores"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {tab === "products" ? renderProducts() : renderStores()}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  content: {
    width: "100%",
    maxWidth: 920,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 6,
    marginBottom: 16,
  },
  backLinkText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "600" },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: {
    marginTop: 3,
    color: MavoraColors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  intro: {
    marginTop: 6,
    marginBottom: 18,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  tabRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  tabActive: {
    backgroundColor: MavoraColors.textPrimary,
    borderColor: MavoraColors.textPrimary,
  },
  tabText: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: "700" },
  tabTextActive: { color: "#FFFFFF" },
  desktopColumns: { flexDirection: "row", flexWrap: "wrap", gap: 24 },
  desktopColumn: { flex: 1, minWidth: 280 },
  columnTitle: {
    marginBottom: 12,
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  storeGrid: { gap: 10 },
  storeCardWrapper: { position: 'relative' },
  storeFavoriteBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  storeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  storeLogo: { width: 46, height: 46, borderRadius: 12 },
  storeLogoPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FDF0E7",
  },
  storeInfo: { flex: 1, minWidth: 0 },
  storeName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  storeType: { marginTop: 2, color: MavoraColors.textSecondary, fontSize: 11.5 },
  loading: { minHeight: 220, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { color: MavoraColors.textSecondary, fontSize: 13 },
  emptyState: {
    minHeight: 240,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FCE9E0",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginTop: 14,
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  emptyCopy: {
    maxWidth: 290,
    marginTop: 6,
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  browseButton: {
    minHeight: 42,
    marginTop: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  browseButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF1EF",
    borderWidth: 1,
    borderColor: "#F3C9C4",
  },
  errorText: { flex: 1, color: "#8B3029", fontSize: 12 },
  retryButton: { padding: 4 },
  retryText: { color: MavoraColors.primaryDark, fontSize: 12, fontWeight: "700" },
});
