import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { MavoraColors } from '@/constants/theme';
import { FavoriteButton } from '@/core/widgets/favorite-button';
import { FavoriteStoreButton } from '@/core/widgets/favorite-store-button';
import { useAuth } from '@/features/auth/presentation/providers/auth-provider';
import { MessageSellerSheet } from '@/features/messaging/presentation/components/message-seller-sheet';
import { ProductController } from '@/features/product/presentation/controllers/product.controller';
import { useProductDetails } from '@/features/product/presentation/use-product-details';

const formatPrice = (price: number) =>
  price.toLocaleString('en-PH', { style: 'currency', currency: 'PHP' });

const humanizeKey = (key: string) =>
  key.replace(/[_-]+/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());

const formatDetailValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(formatDetailValue).join(', ');
  if (value && typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

export function ProductDetailsScreen({ productId }: { productId?: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { product, isLoading, error, reload } = useProductDetails(productId);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [isMessageSheetOpen, setIsMessageSheetOpen] = useState(false);

  useEffect(() => {
    setSelectedVariantId(product?.variants[0]?.id ?? null);
    setSelectedOptions({});
    setQuantity(1);
    setCartFeedback(null);
    setCartError(null);
  }, [product?.product.id]);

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
          <Ionicons name="alert-circle-outline" size={38} color={MavoraColors.primary} />
          <Text style={styles.title}>{error ? 'Product unavailable' : 'Product not found'}</Text>
          {error ? <Text style={styles.bodyText}>{error}</Text> : null}
          <Pressable onPress={reload} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Try again</Text>
          </Pressable>
          <Pressable onPress={() => router.replace('/market')} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>Back to marketplace</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const lowestPrice = product.offers.length
    ? Math.min(...product.offers.map((offer) => offer.selling_price))
    : null;
  const activeImageIndex = product.images.length
    ? selectedImageIndex % product.images.length
    : 0;
  const selectedImage = product.images[activeImageIndex];

  const activeVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? null;
  const basePrice = activeVariant?.price ?? lowestPrice ?? 0;
  const optionsAdjustment = product.optionGroups.reduce(
    (sum, group) =>
      sum +
      (selectedOptions[group.id] ?? []).reduce(
        (groupSum, valueId) =>
          groupSum + (group.values.find((value) => value.id === valueId)?.priceAdjustment ?? 0),
        0,
      ),
    0,
  );
  const unitPrice = basePrice + optionsAdjustment;
  const needsSelection =
    product.variants.length > 0 || product.optionGroups.length > 0;

  const detailEntries = Object.entries(product.details ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && value !== '',
  );

  const toggleOption = (groupId: string, valueId: string, allowMultiple: boolean) => {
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
      router.push('/sign-in');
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
          selectedOptions: Object.entries(selectedOptions).map(([groupId, valueIds]) => ({
            groupId,
            valueIds,
          })),
        },
        product,
      );

      if (!result.success) {
        setCartError(result.error);
        return;
      }

      setCartFeedback('Added to your cart.');
    } catch (cause) {
      setCartError(
        cause instanceof Error ? cause.message : 'Unable to add this product to your cart.',
      );
    } finally {
      setIsAddingToCart(false);
    }
  };

  const placeOrderForOffer = (branchId: string) => {
    if (!user) {
      router.push('/sign-in');
      return;
    }

    router.push(
      `/checkout/${branchId}?productId=${encodeURIComponent(product.product.id)}&quantity=${quantity}`,
    );
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.productCard}>
          <View style={styles.imageFrame}>
            {selectedImage && !imageFailed ? (
              <Image
                source={{ uri: selectedImage }}
                style={styles.productImage}
                resizeMode="contain"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="cube-outline" size={48} color={MavoraColors.primary} />
              </View>
            )}
            {product.images.length > 1 ? (
              <View
                accessible
                accessibilityLabel={`Image ${activeImageIndex + 1} of ${product.images.length}`}
                style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>
                  {activeImageIndex + 1} / {product.images.length}
                </Text>
              </View>
            ) : null}
          </View>

          {product.images.length > 1 ? (
            <View style={styles.thumbnailRow}>
              {product.images.map((image, index) => (
                <Pressable
                  key={`${image}-${index}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Show product image ${index + 1}`}
                  accessibilityState={{ selected: activeImageIndex === index }}
                  onPress={() => {
                    setSelectedImageIndex(index);
                    setImageFailed(false);
                  }}
                  style={[
                    styles.thumbnailFrame,
                    activeImageIndex === index && styles.thumbnailSelected,
                  ]}>
                  <Image source={{ uri: image }} style={styles.thumbnailImage} resizeMode="cover" />
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.productInfo}>
            <View style={styles.badgeRow}>
              {product.category_name ? (
                <Text style={styles.category}>{product.category_name}</Text>
              ) : null}
              {product.business.business_type ? (
                <View style={styles.typeBadge}>
                  <Text style={styles.typeBadgeText}>{product.business.business_type}</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{product.product.name}</Text>
              <FavoriteButton productId={product.product.id} size={22} />
            </View>
            <Text style={styles.price}>
              {unitPrice > 0 ? formatPrice(unitPrice) : 'Currently unavailable'}
              {activeVariant ? <Text style={styles.priceSuffix}> / {activeVariant.name}</Text> : null}
            </Text>
            <Text style={styles.bodyText}>
              {product.description?.trim() || 'The seller has not added a product description yet.'}
            </Text>
          </View>
        </View>

        {product.variants.length > 0 ? (
          <View style={styles.selectionBlock}>
            <Text style={styles.sectionTitle}>Choose a size</Text>
            <View style={styles.chipWrap}>
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                return (
                  <Pressable
                    key={variant.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelectedVariantId(variant.id)}
                    style={[styles.variantChip, isSelected && styles.variantChipSelected]}>
                    <Text
                      style={[
                        styles.variantChipName,
                        isSelected && styles.variantChipNameSelected,
                      ]}>
                      {variant.name}
                    </Text>
                    <Text
                      style={[
                        styles.variantChipPrice,
                        isSelected && styles.variantChipPriceSelected,
                      ]}>
                      {formatPrice(variant.price)}
                    </Text>
                    <Text
                      style={[
                        styles.variantChipStock,
                        isSelected && styles.variantChipStockSelected,
                      ]}>
                      {variant.stock > 0 ? `${variant.stock} left` : 'Out of stock'}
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
                <Text style={styles.sectionTitle}>{group.name}</Text>
                <Text style={styles.groupHint}>
                  {group.isRequired ? 'Required' : 'Optional'}
                  {group.allowMultiple ? ' · choose many' : ''}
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
                      onPress={() => toggleOption(group.id, value.id, group.allowMultiple)}
                      style={[styles.optionChip, isSelected && styles.optionChipSelected]}>
                      <Text
                        style={[styles.optionChipText, isSelected && styles.optionChipTextSelected]}>
                        {value.name}
                      </Text>
                      {value.priceAdjustment !== 0 ? (
                        <Text
                          style={[
                            styles.optionChipPrice,
                            isSelected && styles.optionChipPriceSelected,
                          ]}>
                          {value.priceAdjustment > 0 ? '+' : ''}
                          {formatPrice(value.priceAdjustment)}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}

        {detailEntries.length > 0 ? (
          <View style={styles.selectionBlock}>
            <Text style={styles.sectionTitle}>Product details</Text>
            <View style={styles.detailsCard}>
              {detailEntries.map(([key, value], index) => (
                <View
                  key={key}
                  style={[styles.detailRow, index < detailEntries.length - 1 && styles.detailRowBorder]}>
                  <Text style={styles.detailLabel}>{humanizeKey(key)}</Text>
                  <Text style={styles.detailValue}>{formatDetailValue(value)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Available at</Text>
        {product.offers.length ? (
          <View>
            <View style={styles.quantityRow}>
              <Text style={styles.quantityLabel}>Quantity</Text>
              <View style={styles.quantityControl}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  disabled={quantity <= 1 || isAddingToCart}
                  onPress={() => setQuantity((value) => Math.max(1, value - 1))}
                  style={styles.quantityButton}>
                  <Ionicons name="remove" size={17} color={MavoraColors.textPrimary} />
                </Pressable>
                <Text style={styles.quantityValue}>{quantity}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  disabled={isAddingToCart}
                  onPress={() => setQuantity((value) => value + 1)}
                  style={styles.quantityButton}>
                  <Ionicons name="add" size={17} color={MavoraColors.textPrimary} />
                </Pressable>
              </View>
            </View>
            {cartError ? <Text style={styles.cartError}>{cartError}</Text> : null}
            {cartFeedback ? (
              <Pressable onPress={() => router.push('/cart')} style={styles.cartFeedback}>
                <Text style={styles.cartFeedbackText}>{cartFeedback} View cart</Text>
                <Ionicons name="arrow-forward" size={15} color={MavoraColors.secondary} />
              </Pressable>
            ) : null}
            <View style={styles.offerList}>
              {product.offers.map((offer) => {
                const availableStock = activeVariant ? activeVariant.stock : offer.stock;
                const hasStock = availableStock >= quantity;
                return (
                  <View key={offer.branch_id} style={styles.offerCard}>
                    <View style={styles.offerMain}>
                      <View style={styles.offerIcon}>
                        <Ionicons name="storefront-outline" size={19} color={MavoraColors.secondary} />
                      </View>
                      <View style={styles.offerDetails}>
                        <Text style={styles.offerName}>{offer.branch_name}</Text>
                        <Text style={styles.offerLocation}>
                          {[offer.address, offer.municipality, offer.province].filter(Boolean).join(', ') ||
                            'Location not provided'}
                        </Text>
                        <Text style={styles.stockText}>{availableStock} in stock</Text>
                      </View>
                      <Text style={styles.offerPrice}>{formatPrice(offer.selling_price + optionsAdjustment)}</Text>
                    </View>
                    <View style={styles.offerActions}>
                      <Pressable
                        accessibilityRole="button"
                        disabled={!hasStock || isAddingToCart}
                        onPress={() => void addOfferToCart(offer.branch_id)}
                        style={({ pressed }) => [
                          styles.addToCartButton,
                          (!hasStock || isAddingToCart) && styles.addToCartDisabled,
                          pressed && hasStock && !isAddingToCart && styles.pressed,
                        ]}>
                        <Ionicons name="basket-outline" size={17} color="#FFFFFF" />
                        <Text style={styles.addToCartText}>
                          {hasStock ? (isAddingToCart ? 'Adding…' : 'Add to cart') : 'Not enough stock'}
                        </Text>
                      </Pressable>
                      {!needsSelection ? (
                        <Pressable
                          accessibilityRole="button"
                          disabled={!hasStock || isAddingToCart}
                          onPress={() => placeOrderForOffer(offer.branch_id)}
                          style={({ pressed }) => [
                            styles.placeOrderButton,
                            (!hasStock || isAddingToCart) && styles.addToCartDisabled,
                            pressed && hasStock && !isAddingToCart && styles.pressed,
                          ]}>
                          <Ionicons name="arrow-forward" size={17} color="#FFFFFF" />
                          <Text style={styles.addToCartText}>Place order</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
            {needsSelection ? (
              <Text style={styles.selectionNote}>
                Add this item to your cart to keep the chosen size and options, then check out.
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.unavailableCard}>
            <Ionicons name="time-outline" size={19} color={MavoraColors.textSecondary} />
            <Text style={styles.offerLocation}>No active branch currently has this product in stock.</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Sold by</Text>
        <View style={styles.storeCardWrapper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`View ${product.business.business_name} store`}
            onPress={() => router.push(`/(marketplace)/store/${product.business.id}`)}
            style={({ pressed }) => [styles.storeCard, pressed && styles.pressed]}>
            {product.business.logo_url ? (
              <Image source={{ uri: product.business.logo_url }} style={styles.storeLogo} />
            ) : (
              <View style={styles.storeLogoPlaceholder}>
                <Ionicons name="storefront" size={22} color={MavoraColors.primary} />
              </View>
            )}
            <View style={styles.storeInfo}>
              <Text style={styles.storeName}>{product.business.business_name}</Text>
              <Text style={styles.storeDescription} numberOfLines={2}>
                {product.business.description || 'View the store and browse its products.'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={MavoraColors.textSecondary} />
          </Pressable>
          <FavoriteStoreButton
            businessId={product.business.id}
            size={20}
            style={styles.storeFavoriteOverlay}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Message ${product.business.business_name}`}
          onPress={() => {
            if (!user) {
              router.push('/sign-in');
              return;
            }
            setIsMessageSheetOpen(true);
          }}
          style={({ pressed }) => [styles.messageSellerButton, pressed && styles.pressed]}>
          <View style={styles.messageSellerIcon}>
            <Ionicons name="chatbubble-ellipses" size={17} color={MavoraColors.secondary} />
          </View>
          <View style={styles.messageSellerTextWrap}>
            <Text style={styles.messageSellerTitle}>Message seller</Text>
            <Text style={styles.messageSellerSubtitle}>Ask about this product before you order.</Text>
          </View>
          <Ionicons name="arrow-forward" size={17} color={MavoraColors.secondary} />
        </Pressable>
      </ScrollView>

      <MessageSellerSheet
        visible={isMessageSheetOpen}
        onClose={() => setIsMessageSheetOpen(false)}
        businessId={product.business.id}
        storeName={product.business.business_name}
        storeLogoUrl={product.business.logo_url}
        productName={product.product.name}
        customerId={user?.id ?? null}
        onRequireSignIn={() => router.push('/sign-in')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF8F5' },
  content: { width: '100%', maxWidth: 880, alignSelf: 'center', padding: 20, paddingTop: 16, paddingBottom: 112 },
  productCard: { overflow: 'hidden', backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 1, borderColor: MavoraColors.divider },
  imageFrame: { width: '100%', height: 340, padding: 18, backgroundColor: '#F3EFEA', position: 'relative' },
  productImage: { width: '100%', height: '100%' },
  imageCounter: { position: 'absolute', top: 14, right: 14, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, backgroundColor: 'rgba(35, 32, 29, 0.72)' },
  imageCounterText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  thumbnailRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  thumbnailFrame: { width: 58, height: 58, overflow: 'hidden', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 11, backgroundColor: '#F3EFEA' },
  thumbnailSelected: { borderWidth: 2, borderColor: MavoraColors.secondary },
  thumbnailImage: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEF3ED' },
  productInfo: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 21 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 7 },
  category: { color: MavoraColors.secondary, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: '#EEF2FF' },
  typeBadgeText: { color: '#3D4C8A', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 2 },
  title: { color: MavoraColors.textPrimary, fontSize: 27, fontWeight: '800', letterSpacing: -0.6, flex: 1 },
  price: { color: MavoraColors.primary, fontSize: 23, fontWeight: '800', marginTop: 8 },
  priceSuffix: { color: MavoraColors.textSecondary, fontSize: 13, fontWeight: '700' },
  bodyText: { color: MavoraColors.textSecondary, fontSize: 14, lineHeight: 21, marginTop: 12 },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 18, fontWeight: '800', marginTop: 24, marginBottom: 10 },
  selectionBlock: { marginTop: 4 },
  groupHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 },
  groupHint: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: '700', marginBottom: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  variantChip: { minWidth: 110, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 14, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: '#FFFFFF' },
  variantChipSelected: { borderColor: MavoraColors.secondary, backgroundColor: '#F1F8F4' },
  variantChipName: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '800' },
  variantChipNameSelected: { color: MavoraColors.secondary },
  variantChipPrice: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: '700', marginTop: 3 },
  variantChipPriceSelected: { color: MavoraColors.secondary },
  variantChipStock: { color: MavoraColors.textSecondary, fontSize: 10, marginTop: 3 },
  variantChipStockSelected: { color: MavoraColors.secondary },
  optionChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: MavoraColors.divider, backgroundColor: '#FFFFFF' },
  optionChipSelected: { borderColor: MavoraColors.secondary, backgroundColor: '#F1F8F4' },
  optionChipText: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: '700' },
  optionChipTextSelected: { color: MavoraColors.secondary },
  optionChipPrice: { color: MavoraColors.textSecondary, fontSize: 11, fontWeight: '700' },
  optionChipPriceSelected: { color: MavoraColors.secondary },
  detailsCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14, paddingHorizontal: 14 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, paddingVertical: 11 },
  detailRowBorder: { borderBottomWidth: 1, borderBottomColor: MavoraColors.divider },
  detailLabel: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: '700', flexShrink: 0 },
  detailValue: { color: MavoraColors.textPrimary, fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  offerList: { gap: 9 },
  offerCard: { gap: 11, padding: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14 },
  offerMain: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  offerIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAF3EE' },
  offerDetails: { flex: 1 },
  offerName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: '700' },
  offerLocation: { color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 3, flexShrink: 1 },
  stockText: { color: MavoraColors.secondary, fontSize: 11, fontWeight: '700', marginTop: 4 },
  offerPrice: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '800' },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, paddingHorizontal: 2 },
  quantityLabel: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '700' },
  quantityControl: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 7, borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 18 },
  quantityButton: { width: 25, height: 30, alignItems: 'center', justifyContent: 'center' },
  quantityValue: { minWidth: 16, textAlign: 'center', color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '700' },
  offerActions: { flexDirection: 'row', gap: 8 },
  addToCartButton: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 10, backgroundColor: MavoraColors.secondary },
  placeOrderButton: { flex: 1, minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 10, borderRadius: 10, backgroundColor: MavoraColors.primary },
  addToCartDisabled: { backgroundColor: '#AAA39D' },
  addToCartText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  cartError: { marginBottom: 8, color: MavoraColors.danger, fontSize: 12 },
  cartFeedback: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  cartFeedbackText: { color: MavoraColors.secondary, fontSize: 12, fontWeight: '700' },
  selectionNote: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 16, marginTop: 8 },
  unavailableCard: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14 },
  storeCardWrapper: { position: 'relative' },
  storeFavoriteOverlay: { position: 'absolute', top: 12, right: 44 },
  storeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14 },
  storeLogo: { width: 48, height: 48, borderRadius: 14 },
  storeLogoPlaceholder: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEF3ED' },
  messageSellerButton: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: '#CFE3D9', backgroundColor: '#F1F8F4' },
  messageSellerIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E1F0E7' },
  messageSellerTextWrap: { flex: 1 },
  messageSellerTitle: { color: MavoraColors.secondary, fontSize: 14, fontWeight: '800' },
  messageSellerSubtitle: { color: MavoraColors.textSecondary, fontSize: 11, lineHeight: 15, marginTop: 2 },
  storeInfo: { flex: 1 },
  storeNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  storeName: { color: MavoraColors.textPrimary, fontSize: 15, fontWeight: '800', flex: 1 },
  storeDescription: { color: MavoraColors.textSecondary, fontSize: 12, lineHeight: 17, marginTop: 3 },
  pressed: { opacity: 0.72 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  stateText: { color: MavoraColors.textSecondary, fontSize: 14 },
  secondaryButton: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11, marginTop: 4 },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontWeight: '700' },
  textButton: { padding: 8 },
  textButtonLabel: { color: MavoraColors.primary, fontSize: 14, fontWeight: '700' },
});
