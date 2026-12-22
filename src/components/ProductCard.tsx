import {
  getStoreFontFamily,
  getStoreThemePalette,
} from "@/constants/store-customization";
import { FavoriteButton } from "@/core/widgets/favorite-button";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import {
  DimensionValue,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  ProductMediaSlideshow,
  type ProductMediaSlide,
} from "@/components/ProductMediaSlideshow";

export interface ProductItem {
  id: string;
  name: string;
  price: number | null;
  image_url?: string | null;
  media?: ProductMediaSlide[];
  category_id?: string | null;
  businesses?: {
    business_name: string;
    logo_url?: string | null;
    store_theme?: string | null;
    store_font?: string | null;
  } | null;
  is_age_restricted?: boolean;
  minimum_age?: number;
}

interface ProductCardProps {
  product: ProductItem;
  onPress?: () => void;
  cardWidth?: DimensionValue;
  isCompact?: boolean;
  onFavoriteChange?: (productId: string, isFavorite: boolean) => void;
}

export const ProductCard = ({
  product,
  onPress,
  cardWidth,
  isCompact = false,
  onFavoriteChange,
}: ProductCardProps) => {
  const { isDark } = useMavoraTheme();
  const storeTheme = getStoreThemePalette("default", isDark);
  const cardFontFamily = getStoreFontFamily("system");

  const priceText = product.price != null
    ? `₱${product.price.toFixed(2)}`
    : "Price not available";

  const businessName = product.businesses?.business_name ?? "Local Seller";
  const slides: ProductMediaSlide[] =
    product.media?.length
      ? product.media
      : product.image_url
        ? [{ type: "image", url: product.image_url }]
        : [];

  return (
    <View
      style={StyleSheet.flatten([
        styles.cardWrapper,
        cardWidth
          ? { width: cardWidth, flexBasis: cardWidth, flexGrow: 0, flexShrink: 0 }
          : null,
      ])}>
      <Link href={`/(marketplace)/product/${product.id}`} asChild push>
        <Pressable
          onPress={onPress}
          style={StyleSheet.flatten([
            styles.card,
            { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
          ])}>
        {/* Product Image/Video Slideshow Section */}
        <View
          style={[
            styles.imageContainer,
            isCompact && styles.imageContainerCompact,
            {
              backgroundColor: storeTheme.surfaceAlt,
              borderBottomColor: storeTheme.border,
            },
          ]}>
          <ProductMediaSlideshow
            productId={product.id}
            productName={product.name}
            media={slides}
            accentColor={storeTheme.accent}
            mutedColor={storeTheme.muted}
          />
          {product.is_age_restricted ? (
            <View style={styles.ageBadge}>
              <Text style={styles.ageBadgeText}>
                {product.minimum_age ?? 18}+
              </Text>
            </View>
          ) : null}
        </View>

        {/* Product Info Section */}
        <View
          style={[
            styles.infoContainer,
            isCompact && styles.infoContainerCompact,
          ]}>
          <Text
            numberOfLines={1}
            style={[
              styles.productName,
              { color: storeTheme.text, fontFamily: cardFontFamily },
              isCompact && styles.productNameCompact,
            ]}>
            {product.name}
          </Text>

          <Text
            style={[
              styles.priceText,
              { color: storeTheme.accent, fontFamily: cardFontFamily },
              isCompact && styles.priceTextCompact,
            ]}>
            {priceText}
          </Text>

          {/* Business & Location Row */}
          <View style={styles.locationRow}>
            <Ionicons
              name="location-sharp"
              size={isCompact ? 11 : 12}
              color={storeTheme.accent}
              style={styles.locationIcon}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.businessText,
                { color: storeTheme.muted, fontFamily: cardFontFamily },
                isCompact && styles.businessTextCompact,
              ]}>
              {businessName}
            </Text>
          </View>
        </View>
        </Pressable>
      </Link>

      {/* Floating Heart Favorite Button - kept outside the link so it acts alone */}
      <FavoriteButton
        productId={product.id}
        size={isCompact ? 16 : 18}
        style={[styles.favoriteBtn, isCompact && styles.favoriteBtnCompact]}
        onChange={(isFavorite) => onFavoriteChange?.(product.id, isFavorite)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    position: "relative",
    flexBasis: "48%",
    flexGrow: 1,
    marginBottom: 2,
    ...Platform.select({
      web: {
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
      },
    }),
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    boxShadow: "0px 6px 18px rgba(35, 32, 29, 0.075)",
    ...Platform.select({
      web: {
        cursor: "pointer",
      },
    }),
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1.08,
    position: "relative",
    borderBottomWidth: 1,
  },
  imageContainerCompact: { aspectRatio: 1.22 },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderWidth: 1,
    borderColor: "rgba(238, 232, 226, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.15)",
  },
  favoriteBtnCompact: {
    top: 7,
    right: 7,
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  infoContainer: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 5,
  },
  infoContainerCompact: {
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 10,
    gap: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: -0.15,
  },
  productNameCompact: { fontSize: 12 },
  priceText: {
    fontSize: 16,
    fontWeight: "800",
  },
  priceTextCompact: { fontSize: 14 },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  locationIcon: {
    marginRight: 4,
  },
  businessText: {
    fontSize: 12,
    fontWeight: "500",
    flexShrink: 1,
  },
  businessTextCompact: { fontSize: 10 },
  ageBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#FEE2E2",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    zIndex: 1,
  },
  ageBadgeText: {
    color: "#DC2626",
    fontSize: 9,
    fontWeight: "700",
  },
});
