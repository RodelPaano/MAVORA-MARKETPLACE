import { Stack, usePathname } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';

import { CustomerBottomNav } from '@/components/CustomerBottomNav';
import { MobileAppBar } from '@/components/NavBar';
import { useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export default function CustomerLayout() {
  const { colors } = useMavoraTheme();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isDesktop = width >= 1024;
  const isConversation = /^\/messages\/.+/.test(pathname);
  const navigation = <CustomerBottomNav />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {isDesktop ? navigation : isConversation ? null : <MobileAppBar />}
      <Stack screenOptions={{ headerShown: false }} />
      {!isDesktop && !isConversation ? navigation : null}
    </View>
  );
}
