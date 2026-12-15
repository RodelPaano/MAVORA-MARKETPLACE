import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppConstants } from "@/core/constants/app-constants";
import { MavoraColors } from "@/constants/theme";
import { publicStorageUrl } from "@/core/utils/storage-url";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import {
  fetchTopProducts,
  type TopProduct,
} from "@/features/seller/presentation/controllers/seller.controller";
import {
  fetchSellerBusinesses,
  fetchSellerProducts,
  type SellerBusiness,
  type SellerProduct,
} from "@/features/seller/presentation/controllers/seller.controller";
import { CHART_COLORS, DonutChart } from "@/features/shared/presentation/components/charts/donut-chart";

function productPrice(product: SellerProduct): string {
  const prices = product.branchOffers
    .map((offer) => Number(offer.sellingPrice))
    .filter((price) => Number.isFinite(price));
  if (!prices.length) return "Price not set";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? `₱${min.toFixed(2)}`
    : `₱${min.toFixed(2)} – ₱${max.toFixed(2)}`;
}

export function SellerProductsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<SellerBusiness[]>([]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [bestSellers, setBestSellers] = useState<TopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedBusiness = useMemo(
    () => businesses.find((business) => business.id === businessId) ?? null,
    [businessId, businesses],
  );

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    fetchSellerBusinesses(user.id)
      .then((result) => {
        if (!active) return;
        setBusinesses(result);
        setBusinessId((current) =>
          result.some((business) => business.id === current)
            ? current
            : result[0]?.id ?? null,
        );
      })
      .catch((cause) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Unable to load your businesses.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      if (!businessId) {
        setProducts([]);
        setBestSellers([]);
        setIsProductsLoading(false);
        return;
      }
      let active = true;
      setIsProductsLoading(true);
      fetchSellerProducts(businessId)
        .then((result) => {
          if (active) setProducts(result);
        })
        .catch((cause) => {
          if (active) {
            setError(cause instanceof Error ? cause.message : "Unable to load products.");
          }
        })
        .finally(() => {
          if (active) setIsProductsLoading(false);
        });
      fetchTopProducts([businessId], 30)
        .then((result) => {
          if (active) setBestSellers(result);
        })
        .catch(() => undefined);
      return () => {
        active = false;
      };
    }, [businessId]),
  );

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SELLER WORKSPACE</Text>
        <Text style={styles.title}>Products</Text>
        <Text style={styles.intro}>
          Keep your catalog, pricing, stock, and availability ready for customers.
        </Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.bodyText}>Loading products…</Text>
        </View>
      ) : !businesses.length ? (
        <View style={styles.emptyCard}>
          <Ionicons name="storefront-outline" size={28} color={MavoraColors.secondary} />
          <Text style={styles.cardTitle}>No business is available</Text>
          <Text style={styles.bodyText}>
            Products will appear here after your seller business is approved.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.toolbar}>
            <View style={styles.businessInfo}>
              <Text style={styles.businessLabel}>BUSINESS</Text>
              <Text style={styles.businessName}>{selectedBusiness?.name}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/seller-product/create")}
              style={styles.addButton}>
              <Ionicons name="add" size={19} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Add product</Text>
            </Pressable>
          </View>

          {businesses.length > 1 ? (
            <View style={styles.businessList}>
              {businesses.map((business) => (
                <Pressable
                  key={business.id}
                  onPress={() => setBusinessId(business.id)}
                  style={[
                    styles.businessChoice,
                    business.id === businessId && styles.businessChoiceActive,
                  ]}>
                  <Text
                    style={[
                      styles.businessChoiceText,
                      business.id === businessId && styles.businessChoiceTextActive,
                    ]}>
                    {business.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          {bestSellers.length ? (
            <View style={styles.insightCard}>
              <View style={styles.insightHeading}>
                <Text style={styles.cardTitle}>Best selling products</Text>
                <Text style={styles.bodyText}>Last 30 days</Text>
              </View>
              <DonutChart
                slices={bestSellers.map((product, index) => ({
                  label: product.name,
                  value: product.revenue,
                  color: CHART_COLORS[index % CHART_COLORS.length],
                }))}
              />
            </View>
          ) : null}

          {isProductsLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={MavoraColors.primary} />
              <Text style={styles.bodyText}>Loading catalog…</Text>
            </View>
          ) : null}
          <View style={styles.productList}>
            {products.map((product) => {
              const primaryImage = product.images[0]?.storagePath;
              const imageUrl = primaryImage
                ? publicStorageUrl(AppConstants.productImagesBucket, primaryImage)
                : null;
              const totalStock = product.branchOffers.reduce(
                (sum, offer) => sum + offer.stock,
                0,
              );
              return (
                <Pressable
                  key={product.id}
                  onPress={() =>
                    router.push({
                      pathname: "/seller-product/[productId]/edit",
                      params: { productId: product.id },
                    })
                  }
                  style={styles.productCard}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.productImage} />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <Ionicons name="image-outline" size={24} color="#A7A09A" />
                    </View>
                  )}
                  <View style={styles.productInfo}>
                    <View style={styles.productHeading}>
                      <Text numberOfLines={1} style={styles.cardTitle}>{product.name}</Text>
                      <Text
                        style={[
                          styles.statusBadge,
                          product.status !== "active" && styles.inactiveBadge,
                        ]}>
                        {product.status}
                      </Text>
                    </View>
                    <Text style={styles.price}>{productPrice(product)}</Text>
                    <Text style={styles.bodyText}>
                      {totalStock} in stock · {product.branchOffers.length}{" "}
                      {product.branchOffers.length === 1 ? "branch" : "branches"}
                    </Text>
                    <Text numberOfLines={2} style={styles.description}>
                      {product.description || "No description"}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#A7A09A" />
                </Pressable>
              );
            })}
            {!isProductsLoading && !products.length ? (
              <View style={styles.emptyCard}>
                <Ionicons name="cube-outline" size={28} color={MavoraColors.secondary} />
                <Text style={styles.cardTitle}>Your catalog is ready</Text>
                <Text style={styles.bodyText}>
                  Add your first product and set its price and stock for a branch.
                </Text>
              </View>
            ) : null}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
    backgroundColor: "#FAF8F5",
  },
  header: { marginBottom: 18 },
  eyebrow: {
    color: MavoraColors.secondary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  title: { marginTop: 4, color: MavoraColors.textPrimary, fontSize: 28, fontWeight: "800" },
  intro: { marginTop: 6, color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19 },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
    padding: 14,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  businessInfo: { flex: 1 },
  businessLabel: { color: MavoraColors.secondary, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  businessName: { marginTop: 3, color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: MavoraColors.secondary,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 11, fontWeight: "800" },
  businessList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  businessChoice: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  businessChoiceActive: { borderColor: MavoraColors.secondary, backgroundColor: "#EAF3EE" },
  businessChoiceText: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: "600" },
  businessChoiceTextActive: { color: MavoraColors.secondary, fontWeight: "800" },
  insightCard: {
    gap: 10,
    marginBottom: 14,
    padding: 14,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  insightHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  productList: { gap: 10 },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  productImage: { width: 76, height: 76, borderRadius: 12, backgroundColor: "#F4F1EC" },
  imagePlaceholder: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#F4F1EC",
  },
  productInfo: { flex: 1 },
  productHeading: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { flexShrink: 1, color: MavoraColors.textPrimary, fontSize: 14, fontWeight: "800" },
  statusBadge: {
    overflow: "hidden",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#EAF3EE",
    color: MavoraColors.secondary,
    fontSize: 9,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  inactiveBadge: { backgroundColor: "#F4F1EC", color: MavoraColors.textSecondary },
  price: { marginTop: 5, color: MavoraColors.secondary, fontSize: 13, fontWeight: "800" },
  bodyText: { marginTop: 4, color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16 },
  description: { marginTop: 3, color: MavoraColors.textSecondary, fontSize: 11 },
  emptyCard: {
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    padding: 25,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  loading: { alignItems: "center", gap: 10, paddingVertical: 35 },
  error: {
    marginBottom: 12,
    padding: 11,
    borderRadius: 10,
    backgroundColor: "#FDECE9",
    color: MavoraColors.danger,
    fontSize: 12,
  },
});
