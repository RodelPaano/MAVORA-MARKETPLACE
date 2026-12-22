import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import {
  createMediaScrollTracker,
  MediaScrollContext,
} from '@/components/product-media-visibility';
import {
  getStoreFontFamily,
  getStoreThemePalette,
} from '@/constants/store-customization';
import { FavoriteStoreButton } from '@/core/widgets/favorite-store-button';
import { useStorefront } from '@/features/marketplace/presentation/use-storefront';
import { useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export function StorefrontScreen({ storeId }: { storeId?: string }) {
  const router = useRouter();
  const { colors, isDark } = useMavoraTheme();
  const { width, height } = useWindowDimensions();
  const { storefront, isLoading, error, reload } = useStorefront(storeId);
  const mediaScrollTracker = useMemo(() => createMediaScrollTracker(), []);

  // Same responsive grid rules as the Local Market marketplace.
  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = !isDesktop && (width < 520 || height < 720);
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

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/market');
  };

  if (isLoading) {
    return (
      <View style={[styles.page, { backgroundColor: colors.background }]}>
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Loading store…
          </Text>
        </View>
      </View>
    );
  }

  if (!storefront) {
    return (
      <View style={[styles.page, { backgroundColor: colors.background }]}>
        <View style={styles.centerState}>
          <Ionicons name="storefront-outline" size={40} color={colors.primary} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Store unavailable
          </Text>
          {error ? (
            <Text style={[styles.stateText, { color: colors.textSecondary }]}>
              {error}
            </Text>
          ) : null}
          <Pressable
            onPress={reload}
            style={[
              styles.secondaryButton,
              { backgroundColor: colors.surface, borderColor: colors.divider },
            ]}>
            <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
              Try again
            </Text>
          </Pressable>
          <Pressable onPress={handleBack} style={styles.textButton}>
            <Text style={[styles.textButtonLabel, { color: colors.primary }]}>
              Go back
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const fontFamily = getStoreFontFamily(storefront.store_font);
  // Always follow the seller's saved theme. In dark mode the theme accent is
  // kept and surfaces use the dark palette for contrast.
  const theme = getStoreThemePalette(storefront.store_theme, isDark);

  const titleStyle = { color: theme.text, fontFamily };
  const mutedStyle = { color: theme.muted, fontFamily };

  return (
    <View style={[styles.page, { backgroundColor: theme.background }]}>
      <MediaScrollContext.Provider value={mediaScrollTracker}>
      <ScrollView
        onScroll={(event) =>
          mediaScrollTracker.setScrollY(event.nativeEvent.contentOffset.y)
        }
        scrollEventThrottle={100}
        contentContainerStyle={[
          styles.content,
          isTablet && styles.tabletContent,
          isDesktop && styles.desktopContent,
          isCompact && styles.compactContent,
          { paddingBottom: isDesktop ? 72 : 120 },
        ]}
        showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={handleBack}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={18} color={theme.muted} />
          <Text style={[styles.backText, mutedStyle]}>Back</Text>
        </Pressable>

        <View
          style={[
            styles.storeHeader,
            isCompact && styles.storeHeaderCompact,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          {storefront.logo_url ? (
            <Image
              source={{ uri: storefront.logo_url }}
              style={[styles.logo, isCompact && styles.logoCompact]}
            />
          ) : (
            <View
              style={[
                styles.logoPlaceholder,
                isCompact && styles.logoCompact,
                { backgroundColor: theme.accentSoft },
              ]}>
              <Ionicons name="storefront" size={30} color={theme.accent} />
            </View>
          )}
          <View style={styles.headerInfo}>
            {storefront.business_type ? (
              <Text
                style={[
                  styles.eyebrow,
                  { color: theme.accent, fontFamily },
                ]}>
                {storefront.business_type}
              </Text>
            ) : null}
            <View style={styles.titleRow}>
              <Text
                style={[
                  styles.title,
                  isCompact && styles.titleCompact,
                  titleStyle,
                ]}>
                {storefront.business_name}
              </Text>
              <FavoriteStoreButton
                businessId={storefront.id}
                size={20}
                inactiveColor={theme.muted}
              />
            </View>
            <Text style={[styles.bodyText, mutedStyle]}>
              {storefront.description || 'Browse products from this local store.'}
            </Text>
            <View style={styles.metaRow}>
              {storefront.contact_number ? (
                <View
                  style={[
                    styles.metaPill,
                    { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                  ]}>
                  <Ionicons name="call-outline" size={14} color={theme.accent} />
                  <Text
                    style={[
                      styles.metaPillText,
                      { color: theme.text, fontFamily },
                    ]}>
                    {storefront.contact_number}
                  </Text>
                </View>
              ) : null}
              <View
                style={[
                  styles.metaPill,
                  { backgroundColor: theme.accentSoft, borderColor: theme.border },
                ]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color={theme.accent}
                />
                <Text
                  style={[
                    styles.metaPillText,
                    { color: theme.accent, fontFamily },
                  ]}>
                  {storefront.status === 'active' ? 'Active store' : 'Open store'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {storefront.branches.length ? (
          <>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, titleStyle]}>Store locations</Text>
              <View
                style={[
                  styles.countBadge,
                  { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                ]}>
                <Text
                  style={[
                    styles.countBadgeText,
                    { color: theme.muted, fontFamily },
                  ]}>
                  {storefront.branches.length}
                </Text>
              </View>
            </View>
            <View style={styles.branchList}>
              {storefront.branches.map((branch) => {
                const address =
                  [
                    branch.address,
                    branch.barangay,
                    branch.municipality,
                    branch.province,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'Address not provided';
                const hasFulfillment =
                  branch.pickup_enabled || branch.delivery_enabled;
                return (
                  <View
                    key={branch.id}
                    style={[
                      styles.branchCard,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}>
                    <View
                      style={[
                        styles.branchIconWrap,
                        { backgroundColor: theme.accentSoft },
                      ]}>
                      <Ionicons
                        name="location-outline"
                        size={19}
                        color={theme.accent}
                      />
                    </View>
                    <View style={styles.branchInfo}>
                      <Text style={[styles.branchName, titleStyle]}>
                        {branch.branch_name}
                      </Text>
                      <Text style={[styles.branchAddress, mutedStyle]}>
                        {address}
                      </Text>
                      {branch.contact_number ? (
                        <View style={styles.branchContactRow}>
                          <Ionicons
                            name="call-outline"
                            size={13}
                            color={theme.accent}
                          />
                          <Text
                            style={[
                              styles.branchContactText,
                              { color: theme.text, fontFamily },
                            ]}>
                            {branch.contact_number}
                          </Text>
                        </View>
                      ) : null}
                      <View style={styles.branchTags}>
                        {branch.pickup_enabled ? (
                          <View
                            style={[
                              styles.branchTag,
                              { backgroundColor: theme.successSoft },
                            ]}>
                            <Ionicons
                              name="bag-handle-outline"
                              size={12}
                              color={theme.success}
                            />
                            <Text
                              style={[
                                styles.branchTagText,
                                { color: theme.success, fontFamily },
                              ]}>
                              Pickup available
                            </Text>
                          </View>
                        ) : null}
                        {branch.delivery_enabled ? (
                          <View
                            style={[
                              styles.branchTag,
                              { backgroundColor: theme.successSoft },
                            ]}>
                            <Ionicons
                              name="bicycle-outline"
                              size={12}
                              color={theme.success}
                            />
                            <Text
                              style={[
                                styles.branchTagText,
                                { color: theme.success, fontFamily },
                              ]}>
                              Delivery available
                            </Text>
                          </View>
                        ) : null}
                        {!hasFulfillment ? (
                          <Text style={[styles.branchAddress, mutedStyle]}>
                            Pickup and delivery are not available at this branch.
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        ) : null}

        <View style={styles.productsHeading}>
          <View style={styles.productsHeadingCopy}>
            <Text style={[styles.sectionTitle, titleStyle]}>Available products</Text>
            <Text style={[styles.productsHint, mutedStyle]}>
              Tap a product to open its details.
            </Text>
          </View>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
            ]}>
            <Text style={[styles.countBadgeText, { color: theme.muted, fontFamily }]}>
              {storefront.products.length}
            </Text>
          </View>
        </View>

        {storefront.products.length ? (
          <View style={[styles.productGrid, { gap }]}>
            {storefront.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cardWidth={cardWidth}
                isCompact={isCompact}
              />
            ))}
          </View>
        ) : (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}>
            <Ionicons name="cube-outline" size={30} color={theme.muted} />
            <Text style={[styles.bodyText, mutedStyle]}>
              This store has no active products right now.
            </Text>
          </View>
        )}
      </ScrollView>
      </MediaScrollContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF8F5' },
  content: {
    width: '100%',
    maxWidth: 1280,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  tabletContent: { maxWidth: 900 },
  desktopContent: { paddingHorizontal: 32, paddingTop: 20, paddingBottom: 72 },
  compactContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 104 },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 8,
    marginBottom: 10,
  },
  backText: { color: '#6F6863', fontSize: 14, fontWeight: '600' },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
  },
  storeHeaderCompact: { padding: 16, gap: 12 },
  logo: { width: 76, height: 76, borderRadius: 18, backgroundColor: '#F3EFEA' },
  logoCompact: { width: 64, height: 64, borderRadius: 16 },
  logoPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF3ED',
  },
  headerInfo: { flex: 1, minWidth: 0 },
  eyebrow: {
    color: '#1F7A5C',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 2,
  },
  title: {
    color: '#23201D',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    flex: 1,
  },
  titleCompact: { fontSize: 21 },
  bodyText: {
    color: '#6F6863',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  metaPillText: { fontSize: 11, fontWeight: '700' },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#23201D',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  countBadge: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    borderWidth: 1,
  },
  countBadgeText: { fontSize: 12, fontWeight: '800' },
  branchList: { gap: 10 },
  branchCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  branchIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  branchInfo: { flex: 1, minWidth: 0 },
  branchName: { color: '#23201D', fontSize: 14, fontWeight: '800' },
  branchAddress: {
    color: '#6F6863',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  branchContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  branchContactText: { color: '#23201D', fontSize: 12, fontWeight: '600' },
  branchTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  branchTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  branchTagText: { fontSize: 10, fontWeight: '800' },
  productsHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 26,
    marginBottom: 12,
  },
  productsHeadingCopy: { flex: 1 },
  productsHint: { fontSize: 11, marginTop: 3 },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCard: {
    alignItems: 'center',
    gap: 6,
    padding: 24,
    borderRadius: 14,
    borderWidth: 1,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  stateText: { color: '#6F6863', fontSize: 13, textAlign: 'center' },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E1DA',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 4,
  },
  secondaryButtonText: { color: '#23201D', fontWeight: '700' },
  textButton: { padding: 8 },
  textButtonLabel: { color: '#1F7A5C', fontSize: 14, fontWeight: '700' },
});
