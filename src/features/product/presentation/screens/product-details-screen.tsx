import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";

import {
  getStoreFontFamily,
  getStoreThemePalette,
} from "@/constants/store-customization";
import { MavoraColors } from "@/constants/theme";
import { AppRpc } from "@/core/constants/app-tables";
import { guardedRpc, requireSupabase } from "@/core/services/supabase-service";
import { FavoriteButton } from "@/core/widgets/favorite-button";
import { FavoriteStoreButton } from "@/core/widgets/favorite-store-button";
import { ProductVideoPlayer } from "@/core/widgets/product-video-player";
import { useAuth } from "@/features/auth/presentation/providers/auth-provider";
import { MessageSellerSheet } from "@/features/messaging/presentation/components/message-seller-sheet";
import { ProductController } from "@/features/product/presentation/controllers/product.controller";
import { useProductDetails } from "@/features/product/presentation/use-product-details";
import { useProductReviews } from "@/features/reviews/presentation/hooks/use-product-reviews";
import { useMavoraTheme } from "@/features/shared/presentation/theme/theme-provider";

const formatPrice = (price: number) =>
  price.toLocaleString("en-PH", { style: "currency", currency: "PHP" });

// Check if a customer's age has been verified
async function isCustomerAgeVerified(customerId: string): Promise<boolean> {
  try {
    const client = requireSupabase();
    const { data, error } = await client
      .from("profiles")
      .select("age_verified")
      .eq("id", customerId)
      .single();
    if (error) return false;
    return data?.age_verified === true;
  } catch {
    return false;
  }
}

// Upload ID photo and verify age
async function uploadAndVerifyAge(customerId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      return { success: false, error: "Media library permission required." };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.[0]) {
      return { success: false, error: "No image selected." };
    }

    const asset = result.assets[0];

    // Validate ID type - only National ID and Government ID allowed, not School ID
    const idType = await new Promise<string>((resolve) => {
      Alert.alert(
        "ID Type",
        "What type of ID are you uploading?\n\nNote: Only National ID and Government ID are accepted.\nID must contain birthdate.",
        [
          { text: "National ID", onPress: () => resolve("national_id") },
          { text: "Government ID", onPress: () => resolve("government_id") },
          { text: "School ID (Not allowed)", onPress: () => resolve("school_id") },
          { text: "Cancel", onPress: () => resolve(""), style: "cancel" },
        ],
      );
    });

    // Validate: School ID is not allowed
    if (idType === "school_id" || idType === "") {
      return { success: false, error: "School ID is not allowed. Please use National ID or Government ID (must contain birthdate)." };
    }

    // Compress image before uploading to save storage space
    const compressed = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 1024 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
    );
    const compressedUri = compressed.uri;

    const fileExt = compressedUri.split(".").pop() ?? "jpg";
    const filePath = `${customerId}/${Date.now()}.${fileExt}`;

    // Upload compressed image to private bucket
    const response = await fetch(compressedUri);
    const blob = await response.blob();
    const client = requireSupabase();
    const { error: uploadError } = await client.storage
      .from("age-verification-ids")
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    // Call server RPC to verify age (sets age_verified = true)
    const { data, error: rpcError } = await client.rpc("verify_age_from_id", {
      p_user_id: customerId,
    });

    if (rpcError) {
      return { success: false, error: rpcError.message };
    }

    // Keep the ID photo in storage for now.
    // Age extraction from the ID is not yet implemented,
    // so we retain the photo until that feature is added.

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

const humanizeKey = (key: string) =>
  key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const formatReviewDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatDetailValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(formatDetailValue).join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== null && item !== undefined && item !== "")
      .map(([key, item]) => `${humanizeKey(key)}: ${formatDetailValue(item)}`)
      .join(", ");
  }
  return String(value);
};

export function ProductDetailsScreen({ productId }: { productId?: string }) {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();
  const { isDark } = useMavoraTheme();
  const { product, isLoading, error, reload } = useProductDetails(productId);
  const {
    reviews,
    reviewCount,
    averageRating,
    isLoading: reviewsLoading,
  } = useProductReviews(productId);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null,
  );
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string[]>
  >({});
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  // Sold count state (moved to top to avoid 'Rendered more hooks' error)
  const [soldCount, setSoldCount] = useState<number | null>(null);
  useEffect(() => {
    let isMounted = true;
    async function fetchSoldCount() {
      try {
        if (!product?.product?.id) return;
        const client = requireSupabase();
        // Use RPC that bypasses RLS to get total sold count
        const { data, error } = await client.rpc(
          "get_product_sold_count",
          { p_product_id: product.product.id }
        );
        if (isMounted && !error && data !== null) {
          setSoldCount(data);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Failed to fetch sold count", err);
        }
      }
    }
    void fetchSoldCount();
    // Cleanup: prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [product?.product?.id]);
  const [isMessageSheetOpen, setIsMessageSheetOpen] = useState(false);
  const [isVerifyingAge, setIsVerifyingAge] = useState(false);
  const [pendingBranchId, setPendingBranchId] = useState<string | null>(null);
  const [showAgeVerificationModal, setShowAgeVerificationModal] = useState(false);
  const [ageVerificationError, setAgeVerificationError] = useState<string | null>(null);
  const [messagingFeature, setMessagingFeature] = useState<{
    businessId: string;
    enabled: boolean;
  } | null>(null);
  const sellerBusinessId = product?.business.id ?? null;
  useEffect(() => {
    if (!sellerBusinessId) return;
    let active = true;
    const checkMessaging = async () => {
      try {
        const { data } = await guardedRpc(AppRpc.businessHasFeature, {
          p_business_id: sellerBusinessId,
          p_feature: "messaging",
        });
        if (active) {
          setMessagingFeature({ businessId: sellerBusinessId, enabled: data === true });
        }
      } catch {
        if (active) {
          setMessagingFeature({ businessId: sellerBusinessId, enabled: false });
        }
      }
    };
    void checkMessaging();
    return () => {
      active = false;
    };
  }, [sellerBusinessId]);
  const canMessageSeller =
    messagingFeature?.businessId === sellerBusinessId && messagingFeature.enabled;

  // Reset selection when a different product loads (React's recommended
  // "adjust state when a prop changes" pattern; no setState inside an effect).
  const currentProductId = product?.product.id ?? null;
  const [loadedProductId, setLoadedProductId] = useState<string | null>(
    currentProductId,
  );
  if (loadedProductId !== currentProductId) {
    setLoadedProductId(currentProductId);
    setSelectedVariantId(product?.variants[0]?.id ?? null);
    setSelectedOptions({});
    setSelectedMediaIndex(0);
    setImageFailed(false);
    setQuantity(1);
    setCartFeedback(null);
    setCartError(null);
  }

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/market");
  };

  if (isLoading) {
    return (
      <View style={styles.page}>
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.stateText}>Loading product details…</Text>
        </View>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.page}>
        <View style={styles.centerState}>
          <Ionicons
            name="alert-circle-outline"
            size={38}
            color={MavoraColors.primary}
          />
          <Text style={styles.title}>
            {error ? "Product unavailable" : "Product not found"}
          </Text>
          {error ? <Text style={styles.bodyText}>{error}</Text> : null}
          <Pressable onPress={reload} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Try again</Text>
          </Pressable>
          <Pressable onPress={handleBack} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Go back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const storeTheme = getStoreThemePalette("default", isDark);
  const storeFont = getStoreFontFamily("system");
  const themedTitle = { color: storeTheme.text, fontFamily: storeFont };
  const themedMuted = { color: storeTheme.muted, fontFamily: storeFont };
  const lowestPrice = product.offers.length
    ? Math.min(...product.offers.map((offer) => offer.selling_price))
    : null;
  const isAgeRestricted = product?.product?.is_age_restricted ?? false;
  const minimumAge = product?.product?.minimum_age ?? 18;
  const detailEntries = Object.entries(product.details ?? {}).filter(
    ([key, value]) => {
      if (value === null || value === undefined || value === "") return false;
      // Skip entries where the value is the same as the key (case-insensitive)
      // to avoid showing duplicate data like "HARDWARE HARDWARE"
      const humanized = humanizeKey(key).toLowerCase().trim();
      const formatted = formatDetailValue(value).toLowerCase().trim();
      if (humanized === formatted) return false;
      return true;
    },
  );
  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    null;
  const basePrice = activeVariant?.price ?? lowestPrice ?? 0;
  // Flavors and other choices do not add to the selling price. A size or
  // version uses its own price, which replaces the base selling price.
  const unitPrice = basePrice;
  const totalOfferStock = product.offers.reduce(
    (total, offer) => total + offer.stock,
    0,
  );
  const optionStock = activeVariant ? activeVariant.stock : totalOfferStock;
  const categoryLabel = product.category_name?.trim() ?? "";
  const typeLabel = product.business.business_type?.trim() ?? "";
  const storeLabel = product.business.business_name?.trim() ?? "";
  const secondBadge =
    // Show second badge only if it differs from product name and category label (case-insensitive)
    typeLabel &&
    categoryLabel &&
    typeLabel.toLowerCase() !== categoryLabel.toLowerCase() &&
    typeLabel.toLowerCase() !== product.product.name.toLowerCase()
      ? typeLabel
      : storeLabel &&
          categoryLabel &&
          storeLabel.toLowerCase() !== categoryLabel.toLowerCase() &&
          storeLabel.toLowerCase() !== product.product.name.toLowerCase()
        ? storeLabel
        : null;

  const mediaItems = [
    ...product.videos.map((video, index) => ({
      type: "video" as const,
      key: `video-${video.url}-${index}`,
      uri: video.url,
    })),
    ...product.images.map((image, index) => ({
      type: "image" as const,
      key: `image-${image}-${index}`,
      uri: image,
    })),
  ];
  const activeMediaIndex = mediaItems.length
    ? selectedMediaIndex % mediaItems.length
    : 0;
  const activeMedia = mediaItems[activeMediaIndex];

  const toggleOption = (
    groupId: string,
    valueId: string,
    allowMultiple: boolean,
  ) => {
    setSelectedOptions((previous) => {
      const current = previous[groupId] ?? [];
      if (allowMultiple) {
        return {
          ...previous,
          [groupId]: current.includes(valueId)
            ? current.filter((id) => id !== valueId)
            : [...current, valueId],
        };
      }
      return { ...previous, [groupId]: [valueId] };
    });
  };

  const addOfferToCart = async (branchId: string) => {
    if (!user) {
      router.push("/sign-in");
      return;
    }

    setIsAddingToCart(true);
    setCartFeedback(null);
    setCartError(null);
    try {
      const result = await ProductController.addToCart(
        {
          customerId: user.id,
          branchId,
          productId: product.product.id,
          quantity,
          variantId: selectedVariantId,
          selectedOptions: Object.entries(selectedOptions).map(
            ([groupId, valueIds]) => ({
              groupId,
              valueIds,
            }),
          ),
        },
        product,
      );

      if (!result.success) {
        setCartError(result.error);
        return;
      }

      setCartFeedback("Added to your cart.");
    // Reload product to update stock display
    reload();
    } catch (cause) {
      setCartError(
        cause instanceof Error
          ? cause.message
          : "Unable to add this product to your cart.",
      );
    } finally {
      setIsAddingToCart(false);
    }
  };

  const placeOrderForOffer = async (branchId: string) => {
    if (!user) {
      router.push("/sign-in");
      return;
    }

    // Age verification check for age-restricted products
    if (isAgeRestricted) {
      let isVerified = false;
      try {
        isVerified = await isCustomerAgeVerified(user.id);
      } catch {
        isVerified = false;
      }

      if (!isVerified) {
        setPendingBranchId(branchId);
        setAgeVerificationError(null);
        setShowAgeVerificationModal(true);
        return;
      }
    }

    if (product.variants.length > 0 && !selectedVariantId) {
      setCartError("Please choose a size or version.");
      return;
    }
    const missingGroup = product.optionGroups.find(
      (group) => group.isRequired && !selectedOptions[group.id]?.length,
    );
    if (missingGroup) {
      setCartError(`Please choose ${missingGroup.name.toLowerCase()}.`);
      return;
    }

    setCartError(null);
    router.push(
      `/checkout/${branchId}?productId=${encodeURIComponent(product.product.id)}&quantity=${quantity}`,
    );
  };

  const handleAgeVerificationUpload = async () => {
    if (!user || isVerifyingAge) return;
    setIsVerifyingAge(true);
    setAgeVerificationError(null);
    try {
      const result = await uploadAndVerifyAge(user.id);
      if (result.success) {
        // Refresh the profile so the app knows the user is verified
        await refreshProfile();
        setShowAgeVerificationModal(false);
        // Proceed to checkout after successful verification
        const branchId = pendingBranchId;
        if (branchId) {
          if (product.variants.length > 0 && !selectedVariantId) {
            setCartError("Please choose a size or version.");
            return;
          }
          const missingGroup = product.optionGroups.find(
            (group) => group.isRequired && !selectedOptions[group.id]?.length,
          );
          if (missingGroup) {
            setCartError(`Please choose ${missingGroup.name.toLowerCase()}.`);
            return;
          }
          setCartError(null);
          router.push(
            `/checkout/${branchId}?productId=${encodeURIComponent(product.product.id)}&quantity=${quantity}`,
          );
        }
      } else {
        setAgeVerificationError(result.error ?? "Unknown error.");
      }
    } catch (err) {
      setAgeVerificationError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsVerifyingAge(false);
    }
  };

  return (
    <View style={[styles.page, { backgroundColor: storeTheme.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={handleBack}
          style={styles.backLink}>
          <Ionicons
            name="arrow-back"
            size={18}
            color={storeTheme.muted}
          />
          <Text style={[styles.backText, themedMuted]}>Back</Text>
        </Pressable>
        <View
          style={[
            styles.productCard,
            { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
          ]}>
          <View
            style={[
              styles.imageFrame,
              { backgroundColor: storeTheme.surfaceAlt },
              activeMedia?.type === "video" && styles.videoFrame,
            ]}>
            {activeMedia?.type === "video" ? (
              <ProductVideoPlayer
                key={activeMedia.key}
                uri={activeMedia.uri}
                style={styles.galleryVideoPlayer}
                contentFit="contain"
              />
            ) : activeMedia?.type === "image" && !imageFailed ? (
              <Image
                source={{ uri: activeMedia.uri }}
                style={styles.productImage}
                resizeMode="contain"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <View
                style={[
                  styles.imagePlaceholder,
                  { backgroundColor: storeTheme.accentSoft },
                ]}>
                <Ionicons
                  name="cube-outline"
                  size={48}
                  color={storeTheme.accent}
                />
              </View>
            )}
            {mediaItems.length > 1 ? (
              <View
                accessible
                accessibilityLabel={`Media ${activeMediaIndex + 1} of ${mediaItems.length}`}
                style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>
                  {activeMediaIndex + 1} / {mediaItems.length}
                </Text>
              </View>
            ) : null}
            {activeMedia?.type === "video" ? (
              <View style={styles.videoBadge}>
                <Ionicons name="videocam" size={11} color="#FFFFFF" />
                <Text style={styles.videoBadgeText}>VIDEO</Text>
              </View>
            ) : null}
          </View>

          {mediaItems.length > 1 ? (
            <View style={styles.thumbnailRow}>
              {mediaItems.map((media, index) => (
                <Pressable
                  key={media.key}
                  accessibilityRole="button"
                  accessibilityLabel={
                    media.type === "video"
                      ? `Show product video ${index + 1}`
                      : `Show product image ${index + 1}`
                  }
                  accessibilityState={{ selected: activeMediaIndex === index }}
                  onPress={() => {
                    setSelectedMediaIndex(index);
                    setImageFailed(false);
                  }}
                  style={[
                    styles.thumbnailFrame,
                    { backgroundColor: storeTheme.surfaceAlt, borderColor: storeTheme.border },
                    media.type === "video" && styles.videoThumbnailFrame,
                    activeMediaIndex === index && [
                      styles.thumbnailSelected,
                      { borderColor: storeTheme.accent },
                    ],
                  ]}>
                  {media.type === "video" ? (
                    <View style={styles.videoThumbnail}>
                      <Ionicons
                        name="play-circle"
                        size={26}
                        color="#FFFFFF"
                      />
                      <Text style={styles.videoThumbnailText}>Video</Text>
                    </View>
                  ) : (
                    <Image
                      source={{ uri: media.uri }}
                      style={styles.thumbnailImage}
                      resizeMode="cover"
                    />
                  )}
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.productInfo}>
            <View style={styles.badgeRow}>
              {categoryLabel && categoryLabel.toLowerCase() !== product.product.name.toLowerCase() ? (
                <Text
                  style={[
                    styles.category,
                    { color: storeTheme.accent, fontFamily: storeFont },
                  ]}>
                  {categoryLabel}
                </Text>
              ) : null}
              {secondBadge ? (
                <View
                  style={[
                    styles.typeBadge,
                    { backgroundColor: storeTheme.accentSoft },
                  ]}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.typeBadgeText,
                      { color: storeTheme.accent, fontFamily: storeFont },
                    ]}>
                    {secondBadge}
                  </Text>
                </View>
              ) : null}
              {isAgeRestricted ? (
                <View
                  style={[
                    styles.typeBadge,
                    { backgroundColor: "#FEE2E2" },
                  ]}>
                  <Text
                    style={[
                      styles.typeBadgeText,
                      { color: "#DC2626", fontFamily: storeFont },
                    ]}>
                    {minimumAge}+ Required
                  </Text>
                </View>
              ) : null}
            </View>
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: storeTheme.text, fontFamily: storeFont }]}>
                {product.product.name}
              </Text>
              <FavoriteButton
                productId={product.product.id}
                size={22}
                inactiveColor={storeTheme.muted}
              />
            </View>
            {/* Rating summary */}
            {!reviewsLoading ? (
              <View style={[
                styles.ratingRow,
                { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
              ]}>
                <Ionicons
                  name="star"
                  size={20}
                  color={storeTheme.accent}
                />
                <Text style={[
                  styles.ratingValue,
                  { color: storeTheme.accent, fontFamily: storeFont },
                ]}>
                  {averageRating.toFixed(1)}
                </Text>
                <Text style={[
                  styles.ratingCount,
                  { color: storeTheme.muted, fontFamily: storeFont },
                ]}>
                  ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                </Text>
              </View>
            ) : null}
            {/* Sold count */}
            {soldCount !== null ? (
              <View style={[
                styles.soldRow,
                { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
              ]}>
                <Ionicons
                  name="trending-up"
                  size={18}
                  color={storeTheme.accent}
                />
                <Text style={[
                  styles.soldValue,
                  { color: storeTheme.accent, fontFamily: storeFont },
                ]}>
                  {soldCount}+ sold
                </Text>
              </View>
            ) : null}
            <Text style={[styles.price, { color: storeTheme.accent, fontFamily: storeFont }]}>
              {unitPrice > 0 ? formatPrice(unitPrice) : "Currently unavailable"}
              {activeVariant ? (
                <Text style={[styles.priceSuffix, themedMuted]}>
                  {" / "}
                  {activeVariant.name}
                </Text>
              ) : null}
            </Text>
            <Text style={[styles.bodyText, themedMuted]}>
              {product.description?.trim() ||
                "The seller has not added a product description yet."}
            </Text>
          </View>

        </View>

        {product.variants.length > 0 ? (
          <View style={styles.selectionBlock}>
            <Text style={[styles.sectionTitle, themedTitle]}>Choose a size or version</Text>
            <Text style={[styles.groupHint, themedMuted]}>
              {product.variants.length} available{" "}
              {product.variants.length === 1 ? "option" : "options"} from the
              seller
            </Text>
            <View style={styles.chipWrap}>
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                return (
                  <Pressable
                    key={variant.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelectedVariantId(variant.id)}
                    style={[
                      styles.variantChip,
                      {
                        backgroundColor: storeTheme.surface,
                        borderColor: storeTheme.border,
                      },
                      isSelected && [
                        styles.variantChipSelected,
                        {
                          backgroundColor: storeTheme.accentSoft,
                          borderColor: storeTheme.accent,
                        },
                      ],
                    ]}>
                    <Text
                      style={[
                        styles.variantChipName,
                        { color: storeTheme.text, fontFamily: storeFont },
                        isSelected && [
                          styles.variantChipNameSelected,
                          { color: storeTheme.accent },
                        ],
                      ]}>
                      {variant.name}
                    </Text>
                    <Text
                      style={[
                        styles.variantChipPrice,
                        { color: storeTheme.muted, fontFamily: storeFont },
                        isSelected && [
                          styles.variantChipPriceSelected,
                          { color: storeTheme.accent },
                        ],
                      ]}>
                      {formatPrice(variant.price)}
                    </Text>
                    <Text
                      style={[
                        styles.variantChipStock,
                        { color: storeTheme.muted, fontFamily: storeFont },
                        isSelected && [
                          styles.variantChipStockSelected,
                          { color: storeTheme.accent },
                        ],
                      ]}>
                      {variant.stock > 0
                        ? `${variant.stock} in stock`
                        : "Out of stock"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {product.optionGroups.map((group) => {
          const chosen = selectedOptions[group.id] ?? [];
          return (
            <View key={group.id} style={styles.selectionBlock}>
              <View style={styles.groupHeader}>
                <Text style={[styles.sectionTitle, themedTitle]}>{group.name}</Text>
                <Text style={[styles.groupHint, themedMuted]}>
                  {group.isRequired ? "Required" : "Optional"}
                  {group.allowMultiple ? " · choose many" : ""}
                </Text>
              </View>
              <View style={styles.chipWrap}>
                {group.values.map((value) => {
                  const isSelected = chosen.includes(value.id);
                  return (
                    <Pressable
                      key={value.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() =>
                        toggleOption(group.id, value.id, group.allowMultiple)
                      }
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: storeTheme.surface,
                          borderColor: storeTheme.border,
                        },
                        isSelected && [
                          styles.optionChipSelected,
                          {
                            backgroundColor: storeTheme.accentSoft,
                            borderColor: storeTheme.accent,
                          },
                        ],
                      ]}>
                      <Text
                        style={[
                          styles.optionChipText,
                          { color: storeTheme.text, fontFamily: storeFont },
                          isSelected && [
                            styles.optionChipTextSelected,
                            { color: storeTheme.accent },
                          ],
                        ]}>
                        {value.name}
                      </Text>
                      <Text
                        style={[
                          styles.optionChipPrice,
                          { color: storeTheme.muted, fontFamily: storeFont },
                          isSelected && [
                            styles.optionChipPriceSelected,
                            { color: storeTheme.accent },
                          ],
                        ]}>
                        {unitPrice > 0 ? formatPrice(unitPrice) : "Unavailable"}
                      </Text>
                      <Text
                        style={[
                          styles.optionChipStock,
                          { color: storeTheme.muted, fontFamily: storeFont },
                          isSelected && [
                            styles.optionChipPriceSelected,
                            { color: storeTheme.accent },
                          ],
                        ]}>
                        {optionStock > 0
                          ? `${optionStock} in stock`
                          : "Out of stock"}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}

        {detailEntries.length > 0 ? (
          <View style={styles.selectionBlock}>
            <Text style={[styles.sectionTitle, themedTitle]}>Product details</Text>
            <Text style={[styles.groupHint, themedMuted]}>
              Added by the seller for{" "}
              {product.business.business_type || "this product"}
            </Text>
            <View
              style={[
                styles.detailsCard,
                { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
              ]}>
              {detailEntries.map(([key, value], index) => (
                <View
                  key={key}
                  style={[
                    styles.detailRow,
                    index < detailEntries.length - 1 && [
                      styles.detailRowBorder,
                      { borderBottomColor: storeTheme.border },
                    ],
                  ]}>
                  <Text style={[styles.detailLabel, themedMuted]}>
                    {humanizeKey(key)}
                  </Text>
                  <Text style={[styles.detailValue, themedTitle]}>
                    {formatDetailValue(value)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.reviewHeaderRow}>
          <Text style={[styles.sectionTitle, themedTitle]}>Customer reviews</Text>
          {reviewCount > 0 ? (
            <View
              style={[
                styles.reviewSummaryBadge,
                { backgroundColor: storeTheme.accentSoft },
              ]}>
              <Ionicons name="star" size={13} color={storeTheme.accent} />
              <Text style={[styles.reviewSummaryText, themedTitle]}>
                {averageRating.toFixed(1)} · {reviewCount}{" "}
                {reviewCount === 1 ? "review" : "reviews"}
              </Text>
            </View>
          ) : null}
        </View>
        {reviewsLoading ? (
          <View
            style={[
              styles.reviewEmptyCard,
              { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
            ]}>
            <ActivityIndicator size="small" color={storeTheme.accent} />
            <Text style={[styles.offerLocation, themedMuted]}>Loading reviews…</Text>
          </View>
        ) : reviews.length === 0 ? (
          <View
            style={[
              styles.reviewEmptyCard,
              { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
            ]}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={18}
              color={storeTheme.muted}
            />
            <Text style={[styles.offerLocation, themedMuted]}>
              No reviews yet. Buyers can review this product after delivery.
            </Text>
          </View>
        ) : (
          <View style={styles.reviewList}>
            {reviews.map((review) => (
              <View
                key={review.id}
                style={[
                  styles.reviewCard,
                  { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
                ]}>
                <View style={styles.reviewTopRow}>
                  <View style={styles.reviewAuthorWrap}>
                    <View
                      style={[
                        styles.reviewAvatar,
                        { backgroundColor: storeTheme.accentSoft },
                      ]}>
                      <Ionicons
                        name="person"
                        size={14}
                        color={storeTheme.accent}
                      />
                    </View>
                    <View style={styles.reviewAuthorCopy}>
                      <Text
                        style={[styles.reviewAuthor, themedTitle]}
                        numberOfLines={1}>
                        {review.reviewerName}
                      </Text>
                      <Text style={[styles.reviewDate, themedMuted]}>
                        {formatReviewDate(review.createdAt)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.reviewStars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name={star <= review.rating ? "star" : "star-outline"}
                        size={13}
                        color={
                          star <= review.rating
                            ? storeTheme.accent
                            : storeTheme.muted
                        }
                      />
                    ))}
                  </View>
                </View>
                {review.feedback ? (
                  <Text style={[styles.reviewFeedback, themedMuted]}>
                    {review.feedback}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.sectionTitle, themedTitle]}>Available at</Text>
        {product.offers.length ? (
          <View>
            <View style={styles.quantityRow}>
              <Text style={[styles.quantityLabel, themedTitle]}>Quantity</Text>
              <View
                style={[
                  styles.quantityControl,
                  { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
                ]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  disabled={quantity <= 1 || isAddingToCart}
                  onPress={() => setQuantity((value) => Math.max(1, value - 1))}
                  style={styles.quantityButton}>
                  <Ionicons
                    name="remove"
                    size={17}
                    color={storeTheme.text}
                  />
                </Pressable>
                <Text style={[styles.quantityValue, themedTitle]}>{quantity}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  disabled={isAddingToCart}
                  onPress={() => setQuantity((value) => value + 1)}
                  style={styles.quantityButton}>
                  <Ionicons
                    name="add"
                    size={17}
                    color={storeTheme.text}
                  />
                </Pressable>
              </View>
            </View>
            {cartError ? (
              <Text style={styles.cartError}>{cartError}</Text>
            ) : null}
            {cartFeedback ? (
              <Pressable
                onPress={() => router.push("/cart")}
                style={styles.cartFeedback}>
                <Text
                  style={[
                    styles.cartFeedbackText,
                    { color: storeTheme.accent, fontFamily: storeFont },
                  ]}>
                  {cartFeedback} View cart
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color={storeTheme.accent}
                />
              </Pressable>
            ) : null}
            <View style={styles.offerList}>
              {product.offers.map((offer) => {
                const availableStock = activeVariant
                  ? activeVariant.stock
                  : offer.stock;
                const hasStock = availableStock >= quantity;
                return (
                  <View
                    key={offer.branch_id}
                    style={[
                      styles.offerCard,
                      { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
                    ]}>
                    <View style={styles.offerMain}>
                      <View
                        style={[
                          styles.offerIcon,
                          { backgroundColor: storeTheme.accentSoft },
                        ]}>
                        <Ionicons
                          name="storefront-outline"
                          size={19}
                          color={storeTheme.accent}
                        />
                      </View>
                      <View style={styles.offerDetails}>
                        <Text style={[styles.offerName, themedTitle]}>
                          {offer.branch_name}
                        </Text>
                        <Text style={[styles.offerLocation, themedMuted]}>
                          {[offer.address, offer.municipality, offer.province]
                            .filter(Boolean)
                            .join(", ") || "Location not provided"}
                        </Text>
                        <Text
                          style={[
                            styles.stockText,
                            { color: storeTheme.accent, fontFamily: storeFont },
                          ]}>
                          {quantity > 1
                            ? availableStock - quantity
                            : availableStock} in stock
                        </Text>
                      </View>
                      <Text style={[styles.offerPrice, themedTitle]}>
                        {quantity > 1
                          ? formatPrice(
                              (activeVariant
                                ? activeVariant.price
                                : offer.selling_price) * quantity,
                            )
                          : formatPrice(
                              activeVariant
                                ? activeVariant.price
                                : offer.selling_price,
                            )}
                      </Text>
                    </View>
                    <View style={styles.offerActions}>
                      <Pressable
                        accessibilityRole="button"
                        disabled={!hasStock || isAddingToCart}
                        onPress={() => void addOfferToCart(offer.branch_id)}
                        style={({ pressed }) => [
                          styles.addToCartButton,
                          (!hasStock || isAddingToCart) &&
                            styles.addToCartDisabled,
                          pressed &&
                            hasStock &&
                            !isAddingToCart &&
                            styles.pressed,
                        ]}>
                        <Ionicons
                          name="basket-outline"
                          size={17}
                          color="#FFFFFF"
                        />
                        <Text style={[styles.addToCartText, { fontFamily: storeFont }]}>
                          {hasStock
                            ? isAddingToCart
                              ? "Adding…"
                              : "Add to cart"
                            : "Not enough stock"}
                        </Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        disabled={!hasStock || isAddingToCart || isVerifyingAge}
                        onPress={() => placeOrderForOffer(offer.branch_id)}
                        style={({ pressed }) => [
                          styles.placeOrderButton,
                          (!hasStock || isAddingToCart || isVerifyingAge) &&
                            styles.addToCartDisabled,
                          pressed &&
                            hasStock &&
                            !isAddingToCart &&
                            !isVerifyingAge &&
                            styles.pressed,
                        ]}>
                        {isVerifyingAge ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons
                              name="arrow-forward"
                              size={17}
                              color="#FFFFFF"
                            />
                            <Text style={[styles.addToCartText, { fontFamily: storeFont }]}>Place order</Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View
            style={[
              styles.unavailableCard,
              { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
            ]}>
            <Ionicons
              name="time-outline"
              size={19}
              color={storeTheme.muted}
            />
            <Text style={[styles.offerLocation, themedMuted]}>
              No active branch currently has this product in stock.
            </Text>
          </View>
        )}

        <Text style={[styles.sectionTitle, themedTitle]}>Sold by</Text>
        <View style={styles.storeCardWrapper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View ${product.business.business_name} store`}
            onPress={() =>
              router.push(`/(marketplace)/store/${product.business.id}`)
            }
            style={({ pressed }) => [
              styles.storeCard,
              { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
              pressed && styles.pressed,
            ]}>
            {product.business.logo_url ? (
              <Image
                source={{ uri: product.business.logo_url }}
                style={styles.storeLogo}
              />
            ) : (
              <View
                style={[
                  styles.storeLogoPlaceholder,
                  { backgroundColor: storeTheme.accentSoft },
                ]}>
                <Ionicons
                  name="storefront"
                  size={22}
                  color={storeTheme.accent}
                />
              </View>
            )}
            <View style={styles.storeInfo}>
              <Text style={[styles.storeName, themedTitle]}>
                {product.business.business_name}
              </Text>
              <Text
                style={[styles.storeDescription, themedMuted]}
                numberOfLines={2}>
                {product.business.description ||
                  "View the store and browse its products."}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={storeTheme.muted}
            />
          </Pressable>
          <FavoriteStoreButton
            businessId={product.business.id}
            size={20}
            inactiveColor={storeTheme.muted}
            style={styles.storeFavoriteOverlay}
          />
        </View>

        {canMessageSeller ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Message ${product.business.business_name}`}
            onPress={() => {
              if (!user) {
                router.push("/sign-in");
                return;
              }
              setIsMessageSheetOpen(true);
            }}
            style={({ pressed }) => [
              styles.messageSellerButton,
              {
                backgroundColor: storeTheme.accentSoft,
                borderColor: storeTheme.accent,
              },
              pressed && styles.pressed,
            ]}>
            <View
              style={[
                styles.messageSellerIcon,
                { backgroundColor: storeTheme.accentSoft },
              ]}>
              <Ionicons
                name="chatbubble-ellipses"
                size={17}
                color={storeTheme.accent}
              />
            </View>
            <View style={styles.messageSellerTextWrap}>
              <Text
                style={[
                  styles.messageSellerTitle,
                  { color: storeTheme.accent, fontFamily: storeFont },
                ]}>
                Message seller
              </Text>
              <Text style={[styles.messageSellerSubtitle, themedMuted]}>
                Ask about this product before you order.
              </Text>
            </View>
            <Ionicons
              name="arrow-forward"
              size={17}
              color={storeTheme.accent}
            />
          </Pressable>
        ) : null}
      </ScrollView>

      {canMessageSeller ? (
        <MessageSellerSheet
          visible={isMessageSheetOpen}
          onClose={() => setIsMessageSheetOpen(false)}
          businessId={product.business.id}
          storeName={product.business.business_name}
          storeLogoUrl={product.business.logo_url}
          productName={product.product.name}
          customerId={user?.id ?? null}
          onRequireSignIn={() => router.push("/sign-in")}
        />
      ) : null}

      {/* Age Verification Modal */}
      <Modal
        visible={showAgeVerificationModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isVerifyingAge) setShowAgeVerificationModal(false);
        }}
        accessibilityViewIsModal>
        <View style={styles.ageModalBackdrop}>
          <View style={styles.ageModalCard}>
            <View style={styles.ageModalIcon}>
              <Ionicons name="shield-checkmark-outline" size={32} color={MavoraColors.primary} />
            </View>
            <Text style={styles.ageModalTitle}>Age verification required</Text>
            <Text style={styles.ageModalText}>
              This product requires the buyer to be 18 years or older. Please upload a government ID to verify your age.
            </Text>
            {ageVerificationError ? (
              <Text style={styles.ageModalError}>{ageVerificationError}</Text>
            ) : null}
            <View style={styles.ageModalActions}>
              <Pressable
                accessibilityRole="button"
                disabled={isVerifyingAge}
                onPress={() => {
                  if (!isVerifyingAge) setShowAgeVerificationModal(false);
                }}
                style={({ pressed }) => [
                  styles.ageModalCancelButton,
                  isVerifyingAge && styles.ageModalDisabled,
                  pressed && !isVerifyingAge && styles.pressed,
                ]}>
                <Text style={styles.ageModalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isVerifyingAge}
                onPress={() => void handleAgeVerificationUpload()}
                style={({ pressed }) => [
                  styles.ageModalUploadButton,
                  isVerifyingAge && styles.ageModalDisabled,
                  pressed && !isVerifyingAge && styles.pressed,
                ]}>
                {isVerifyingAge ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.ageModalUploadText}>Upload ID</Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FAF8F5" },
  content: {
    width: "100%",
    maxWidth: 880,
    alignSelf: "center",
    padding: 20,
    paddingTop: 16,
    paddingBottom: 112,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingRight: 8,
    marginBottom: 10,
  },
  backText: {
    color: MavoraColors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  productCard: {
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
  },
  imageFrame: {
    width: "100%",
    aspectRatio: 1.05,
    maxHeight: 380,
    padding: 18,
    backgroundColor: "#F3EFEA",
    position: "relative",
  },
  productImage: { width: "100%", height: "100%" },
  videoFrame: {
    padding: 0,
    backgroundColor: "#0F1814",
  },
  galleryVideoPlayer: {
    width: "100%",
    height: "100%",
    backgroundColor: "#0F1814",
  },
  videoBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "rgba(35, 32, 29, 0.72)",
  },
  videoBadgeText: { color: "#FFFFFF", fontSize: 9, fontWeight: "800", letterSpacing: 0.5 },
  imageCounter: {
    position: "absolute",
    top: 14,
    right: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "rgba(35, 32, 29, 0.72)",
  },
  imageCounterText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  thumbnailRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  thumbnailFrame: {
    width: 58,
    height: 58,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 11,
    backgroundColor: "#F3EFEA",
  },
  thumbnailSelected: { borderWidth: 2, borderColor: MavoraColors.secondary },
  videoThumbnailFrame: { backgroundColor: "#0F1814" },
  thumbnailImage: { width: "100%", height: "100%" },
  videoThumbnail: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  videoThumbnailText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF3ED",
  },
  productInfo: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 21 },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 7,
  },
  category: {
    color: MavoraColors.secondary,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  typeBadge: {
    maxWidth: "70%",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
  },
  typeBadgeText: {
    color: "#3D4C8A",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 2,
  },
  title: {
    color: MavoraColors.textPrimary,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.6,
    flex: 1,
  },
  price: {
    color: MavoraColors.primary,
    fontSize: 23,
    fontWeight: "800",
    marginTop: 8,
  },
  totalPriceText: {
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 4,
  },
  priceSuffix: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    fontWeight: "700",
  },
  bodyText: {
    color: MavoraColors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  sectionTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 24,
    marginBottom: 10,
  },
  selectionBlock: { marginTop: 4 },
  groupHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },
  groupHint: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 12,
  },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  variantChip: {
    minWidth: 110,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  variantChipSelected: {
    borderColor: MavoraColors.secondary,
    backgroundColor: "#F1F8F4",
  },
  variantChipName: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  variantChipNameSelected: { color: MavoraColors.secondary },
  variantChipPrice: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3,
  },
  variantChipPriceSelected: { color: MavoraColors.secondary },
  variantChipStock: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    marginTop: 3,
  },
  variantChipStockSelected: { color: MavoraColors.secondary },
  optionChip: {
    minWidth: 110,
    alignItems: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: "#FFFFFF",
  },
  optionChipSelected: {
    borderColor: MavoraColors.secondary,
    backgroundColor: "#F1F8F4",
  },
  optionChipText: {
    color: MavoraColors.textPrimary,
    fontSize: 12.5,
    fontWeight: "800",
  },
  optionChipTextSelected: { color: MavoraColors.secondary },
  optionChipPrice: {
    color: MavoraColors.textSecondary,
    fontSize: 11.5,
    fontWeight: "700",
    marginTop: 4,
  },
  optionChipPriceSelected: { color: MavoraColors.secondary },
  optionChipStock: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    marginTop: 3,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
    paddingVertical: 11,
  },
  detailRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: MavoraColors.divider,
  },
  detailLabel: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 0,
  },
  detailValue: {
    color: MavoraColors.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  offerList: { gap: 9 },
  offerCard: {
    gap: 11,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
  },
  offerMain: { flexDirection: "row", alignItems: "center", gap: 11 },
  offerIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF3EE",
  },
  offerDetails: { flex: 1 },
  offerName: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  offerLocation: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
    flexShrink: 1,
  },
  stockText: {
    color: MavoraColors.secondary,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 4,
  },
  offerPrice: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  quantityLabel: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  quantityControl: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 7,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 18,
  },
  quantityButton: {
    width: 25,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityValue: {
    minWidth: 16,
    textAlign: "center",
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  offerActions: { flexDirection: "row", gap: 8 },
  addToCartButton: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#16A34A",
  },
  placeOrderButton: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#FF6B35",
  },
  addToCartDisabled: { backgroundColor: "#D1D5DB" },
  textButton: { padding: 8 },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 4,
  },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontWeight: "700" },
  textButtonLabel: {
    color: MavoraColors.primary,
    fontSize: 14,
    fontWeight: "700",
  },
  addToCartText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  cartError: { marginBottom: 8, color: MavoraColors.danger, fontSize: 12 },
  cartFeedback: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  cartFeedbackText: {
    color: MavoraColors.secondary,
    fontSize: 12,
    fontWeight: "700",
  },
  selectionNote: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 8,
  },

  // Rating and sold count styles
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    marginBottom: 12,
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
  },
  ratingValue: {
    color: "#F59E0B",
    fontSize: 16,
    fontWeight: "700",
  },
  ratingCount: {
    color: "#6B7280",
    fontSize: 12,
  },
  soldRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 8,
    marginBottom: 12,
    backgroundColor: "#F8F9FA",
    borderRadius: 8,
  },
  soldValue: {
    color: "#10B981",
    fontSize: 16,
    fontWeight: "700",
  },
  reviewHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 10,
  },
  reviewSummaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "#FFF6E2",
  },
  reviewSummaryText: {
    color: MavoraColors.textPrimary,
    fontSize: 11,
    fontWeight: "800",
  },
  reviewList: { gap: 9 },
  reviewEmptyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
  },
  reviewCard: {
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
    gap: 9,
  },
  reviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  reviewAuthorWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  reviewAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EAF3EE",
  },
  reviewAuthorCopy: { flex: 1 },
  reviewAuthor: {
    color: MavoraColors.textPrimary,
    fontSize: 13,
    fontWeight: "800",
  },
  reviewDate: {
    color: MavoraColors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  reviewStars: { flexDirection: "row", gap: 1 },
  reviewFeedback: {
    color: MavoraColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  unavailableCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
  },
  storeCardWrapper: { position: "relative" },
  storeFavoriteOverlay: { position: "absolute", top: 12, right: 44 },
  storeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    borderRadius: 14,
  },
  storeLogo: { width: 48, height: 48, borderRadius: 14 },
  storeLogoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF3ED",
  },
  messageSellerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#CFE3D9",
    backgroundColor: "#F1F8F4",
  },
  messageSellerIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E1F0E7",
  },
  messageSellerTextWrap: { flex: 1 },
  messageSellerTitle: {
    color: MavoraColors.secondary,
    fontSize: 14,
    fontWeight: "800",
  },
  messageSellerSubtitle: {
    color: MavoraColors.textSecondary,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  storeInfo: { flex: 1 },
  storeNameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  storeName: {
    color: MavoraColors.textPrimary,
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
  },
  storeDescription: {
    color: MavoraColors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  pressed: { opacity: 0.72 },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  stateText: { color: MavoraColors.textSecondary, fontSize: 14 },
  ageModalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
  },
  ageModalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  ageModalIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    backgroundColor: "#FDF0EA",
  },
  ageModalTitle: {
    color: MavoraColors.textPrimary,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  ageModalText: {
    color: MavoraColors.textSecondary,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  ageModalError: {
    color: MavoraColors.danger,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 16,
    maxWidth: 300,
  },
  ageModalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  ageModalCancelButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: MavoraColors.divider,
    backgroundColor: MavoraColors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ageModalCancelText: {
    color: MavoraColors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  ageModalUploadButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: MavoraColors.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  ageModalUploadText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  ageModalDisabled: {
    opacity: 0.5,
  },
});
