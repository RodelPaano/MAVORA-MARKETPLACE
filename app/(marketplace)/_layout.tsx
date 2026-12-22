import { Stack } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';

import { MobileAppBar } from '@/components/NavBar';
import { ResponsiveMarketplaceNavigation } from '@/components/ResponsiveMarketplaceNavigation';
import { useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export default function MarketplaceLayout() {
  const { colors, isDark } = useMavoraTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const navigation = <ResponsiveMarketplaceNavigation />;

  return (
    <View
      key={isDark ? 'dark' : 'light'}
      style={{ flex: 1, backgroundColor: colors.background }}>
      {isDesktop ? navigation : <MobileAppBar />}
      <Stack screenOptions={{ headerShown: false }} />
      {!isDesktop ? navigation : null}
    </View>
  );
}
