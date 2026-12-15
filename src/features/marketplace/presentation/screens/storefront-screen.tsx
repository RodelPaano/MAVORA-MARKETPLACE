import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ProductCard } from '@/components/ProductCard';
import { MavoraColors } from '@/constants/theme';
import {
  getStoreFontFamily,
  getStoreTheme,
} from '@/constants/store-customization';
import { useStorefront } from '@/features/marketplace/presentation/use-storefront';
import { FavoriteStoreButton } from '@/core/widgets/favorite-store-button';

export function StorefrontScreen({ storeId }: { storeId?: string }) {
  const router = useRouter();
  const { storefront, isLoading, error, reload } = useStorefront(storeId);

  if (isLoading) {
    return (
      <View style={[styles.page, { backgroundColor: MavoraColors.background }]}>
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={MavoraColors.primary} />
          <Text style={styles.bodyText}>Loading store…</Text>
        </View>
      </View>
    );
  }

  if (!storefront) {
    return (
      <View style={[styles.page, { backgroundColor: MavoraColors.background }]}>
        <View style={styles.centerState}>
          <Ionicons name="storefront-outline" size={40} color={MavoraColors.primary} />
          <Text style={styles.title}>Store unavailable</Text>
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

  const storeTheme = getStoreTheme(storefront.store_theme);
  const fontFamily = getStoreFontFamily(storefront.store_font);
  const titleStyle = { color: storeTheme.text, fontFamily };
  const mutedStyle = { color: storeTheme.muted, fontFamily };
  const accentStyle = { color: storeTheme.accent, fontFamily };

  return (
    <View style={[styles.page, { backgroundColor: storeTheme.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/market')}
          style={styles.backLink}>
          <Ionicons name="arrow-back" size={18} color={storeTheme.muted} />
          <Text style={[styles.backText, mutedStyle]}>Marketplace</Text>
        </Pressable>

        <View
          style={[
            styles.storeHeader,
            { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
          ]}>
          {storefront.logo_url ? (
            <Image source={{ uri: storefront.logo_url }} style={styles.logo} />
          ) : (
            <View style={[styles.logoPlaceholder, { backgroundColor: `${storeTheme.accent}1A` }]}>
              <Ionicons name="storefront" size={30} color={storeTheme.accent} />
            </View>
          )}
          <View style={styles.headerInfo}>
            {storefront.business_type ? (
              <Text style={[styles.eyebrow, { color: storeTheme.accent, fontFamily }]}>
                {storefront.business_type}
              </Text>
            ) : null}
            <View style={styles.titleRow}>
              <Text style={[styles.title, titleStyle]}>{storefront.business_name}</Text>
              <FavoriteStoreButton businessId={storefront.id} size={20} />
            </View>
            <Text style={[styles.bodyText, mutedStyle]}>
              {storefront.description || 'Browse products from this local store.'}
            </Text>
            {storefront.contact_number ? (
              <View style={styles.contactRow}>
                <Ionicons name="call-outline" size={15} color={storeTheme.accent} />
                <Text style={[styles.contactText, titleStyle]}>{storefront.contact_number}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {storefront.branches.length ? (
          <>
            <Text style={[styles.sectionTitle, titleStyle]}>Store locations</Text>
            <View style={styles.branchList}>
              {storefront.branches.map((branch) => (
                <View
                  key={branch.id}
                  style={[
                    styles.branchCard,
                    { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
                  ]}>
                  <Ionicons name="location-outline" size={19} color={storeTheme.accent} />
                  <View style={styles.branchInfo}>
                    <Text style={[styles.branchName, titleStyle]}>{branch.branch_name}</Text>
                    <Text style={[styles.bodyText, mutedStyle]}>
                      {[branch.address, branch.barangay, branch.municipality, branch.province]
                        .filter(Boolean)
                        .join(', ') || 'Address not provided'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <View style={styles.productsHeading}>
          <Text style={[styles.sectionTitle, titleStyle]}>Products</Text>
          <Text style={[styles.productCount, { color: storeTheme.muted, fontFamily }]}>
            {storefront.products.length}
          </Text>
        </View>
        {storefront.products.length ? (
          <View style={styles.productList}>
            {storefront.products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cardWidth="100%"
                fontFamily={fontFamily}
                accentColor={storeTheme.accent}
                surfaceColor={storeTheme.surface}
                borderColor={storeTheme.border}
                titleColor={storeTheme.text}
                mutedColor={storeTheme.muted}
              />
            ))}
          </View>
        ) : (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: storeTheme.surface, borderColor: storeTheme.border },
            ]}>
            <Ionicons name="cube-outline" size={30} color={storeTheme.muted} />
            <Text style={[styles.bodyText, mutedStyle]}>
              This store has no active products right now.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FAF8F5' },
  content: { width: '100%', maxWidth: 880, alignSelf: 'center', padding: 20, paddingBottom: 112 },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 12 },
  backText: { color: MavoraColors.textSecondary, fontSize: 14, fontWeight: '600' },
  storeHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 16, padding: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 18 },
  logo: { width: 76, height: 76, borderRadius: 18 },
  logoPlaceholder: { width: 76, height: 76, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEF3ED' },
  headerInfo: { flex: 1 },
  eyebrow: { color: MavoraColors.secondary, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 5 },
  title: { color: MavoraColors.textPrimary, fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  bodyText: { color: MavoraColors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 6 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  contactText: { color: MavoraColors.textPrimary, fontSize: 13, fontWeight: '600' },
  sectionTitle: { color: MavoraColors.textPrimary, fontSize: 18, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  branchList: { gap: 9 },
  branchCard: { flexDirection: 'row', gap: 10, padding: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14 },
  branchInfo: { flex: 1 },
  branchName: { color: MavoraColors.textPrimary, fontSize: 14, fontWeight: '700' },
  productsHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  productCount: { color: MavoraColors.textSecondary, fontSize: 12, fontWeight: '700', marginTop: 12 },
  productList: { gap: 12 },
  emptyCard: { alignItems: 'center', gap: 5, padding: 22, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 14 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  secondaryButton: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: MavoraColors.divider, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11, marginTop: 4 },
  secondaryButtonText: { color: MavoraColors.textPrimary, fontWeight: '700' },
  textButton: { padding: 8 },
  textButtonLabel: { color: MavoraColors.primary, fontSize: 14, fontWeight: '700' },
});
