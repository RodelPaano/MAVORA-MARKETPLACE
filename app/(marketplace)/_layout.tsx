import { Stack } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';

import { MobileAppBar } from '@/components/NavBar';
import { ResponsiveMarketplaceNavigation } from '@/components/ResponsiveMarketplaceNavigation';

export default function MarketplaceLayout() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const navigation = <ResponsiveMarketplaceNavigation />;

  return (
    <View style={{ flex: 1 }}>
      {isDesktop ? navigation : <MobileAppBar />}
      <Stack screenOptions={{ headerShown: false }} />
      {!isDesktop ? navigation : null}
    </View>
  );
}
