import { MavoraColors } from "@/constants/theme";
import { FavoriteButton } from "@/core/widgets/favorite-button";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import {
  DimensionValue,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export interface ProductItem {
  id: string;
  name: string;
  price: number | null;
  image_url?: string | null;
  category_id?: string | null;
  businesses?: {
    business_name: string;
    logo_url?: string | null;
  } | null;
}

type StoreLook = {
  fontFamily?: string;
  accentColor?: string;
  surfaceColor?: string;
  borderColor?: string;
  titleColor?: string;
  mutedColor?: string;
};

interface ProductCardProps extends StoreLook {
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
  fontFamily,
  accentColor = MavoraColors.primary,
  surfaceColor = "#FFFFFF",
  borderColor = "#EEE8E2",
  titleColor = MavoraColors.textPrimary,
  mutedColor = "#64748B",
}: ProductCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);

  const priceText = product.price != null
    ? `₱${product.price.toFixed(2)}`
    : "Price not available";

  const businessName = product.businesses?.business_name ?? "Local Seller";

  return (
    <View
      style={StyleSheet.flatten([
        styles.cardWrapper,
        cardWidth
          ? { width: cardWidth, flexBasis: cardWidth, flexGrow: 0, flexShrink: 0 }
          : null,
      ])}>
      <Link href={`/(marketplace)/product/${product.id}`} asChild>
        <Pressable
          onPress={onPress}
          style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}>
        {/* Product Image Section */}
        <View
          style={[
            styles.imageContainer,
            isCompact && styles.imageContainerCompact,
          ]}>
          {product.image_url && !imageFailed ? (
            <Image
              source={{ uri: product.image_url }}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <View style={styles.placeholderIconBadge}>
                <Ionicons
                  name="cube-outline"
                  size={28}
                  color={accentColor}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[styles.placeholderText, { color: mutedColor, fontFamily }]}>
                {product.name}
              </Text>
            </View>
          )}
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
              { color: titleColor, fontFamily },
              isCompact && styles.productNameCompact,
            ]}>
            {product.name}
          </Text>

          <Text
            style={[
              styles.priceText,
              { color: accentColor, fontFamily },
              isCompact && styles.priceTextCompact,
            ]}>
            {priceText}
          </Text>

          {/* Business & Location Row */}
          <View style={styles.locationRow}>
            <Ionicons
              name="location-sharp"
              size={isCompact ? 11 : 12}
              color="#3B82F6"
              style={styles.locationIcon}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.businessText,
                { color: mutedColor, fontFamily },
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
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#EEE8E2",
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
    backgroundColor: "#F5F3F0",
    position: "relative",
    borderBottomWidth: 1,
    borderBottomColor: "#F0EBE6",
  },
  imageContainerCompact: { aspectRatio: 1.22 },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholderContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FEF3ED",
    padding: 8,
  },
  placeholderIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.08)",
  },
  placeholderText: {
    fontSize: 11,
    fontWeight: "700",
    color: MavoraColors.textSecondary,
    textAlign: "center",
  },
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
    color: MavoraColors.textPrimary,
    letterSpacing: -0.15,
  },
  productNameCompact: { fontSize: 12 },
  priceText: {
    fontSize: 16,
    fontWeight: "800",
    color: MavoraColors.primary,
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
    color: "#64748B",
    flexShrink: 1,
  },
  businessTextCompact: { fontSize: 10 },
});
