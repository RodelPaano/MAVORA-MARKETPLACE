import { Stack, usePathname } from 'expo-router';
import { useWindowDimensions, View } from 'react-native';

import { CustomerBottomNav } from '@/components/CustomerBottomNav';
import { MobileAppBar } from '@/components/NavBar';
import { ReviewPromptHost } from '@/features/reviews/presentation/components/review-prompt-host';
import { useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export default function CustomerLayout() {
  const { colors, isDark } = useMavoraTheme();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isDesktop = width >= 1024;
  const isConversation = /^\/messages\/.+/.test(pathname);
  const navigation = <CustomerBottomNav />;

  return (
    <View key={isDark ? 'dark' : 'light'} style={{ flex: 1, backgroundColor: colors.background }}>
      {isDesktop ? navigation : isConversation ? null : <MobileAppBar />}
      <View key={isDark ? 'dark' : 'light'} style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>
      {!isDesktop && !isConversation ? navigation : null}
      <ReviewPromptHost />
    </View>
  );
}
