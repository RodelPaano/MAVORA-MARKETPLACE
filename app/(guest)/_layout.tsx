import { Stack } from 'expo-router';
import { View } from 'react-native';

import { useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export default function GuestLayout() {
  const { colors, isDark } = useMavoraTheme();
  return (
    <View
      key={isDark ? 'dark' : 'light'}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}
