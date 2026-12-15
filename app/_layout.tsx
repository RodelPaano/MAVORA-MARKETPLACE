import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect } from 'react';

import type { MavoraThemePalette } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/features/auth/presentation/providers/auth-provider';
import { UnreadBadgesProvider } from '@/features/shared/presentation/unread-badges';
import { MavoraThemeProvider, useMavoraTheme } from '@/features/shared/presentation/theme/theme-provider';

export default function RootLayout() {
  return (
    <MavoraThemeProvider>
      <AuthProvider>
        <UnreadBadgesProvider>
          <ThemedRootNavigator />
        </UnreadBadgesProvider>
      </AuthProvider>
    </MavoraThemeProvider>
  );
}

function ThemedRootNavigator() {
  const { colors, isDark } = useMavoraTheme();
  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    dark: isDark,
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.divider,
      notification: colors.danger,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator colors={colors} isDark={isDark} />
    </ThemeProvider>
  );
}

function RootNavigator({ colors, isDark }: { colors: MavoraThemePalette; isDark: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const routeGroup = segments[0];
  const {
    isLoading,
    user,
    role,
    canAccessSeller,
    errorMessage,
    refreshProfile,
    signOut,
  } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const isProtected = routeGroup === '(customer)' || routeGroup === '(seller)' || routeGroup === '(admin)';
    if (isProtected && !user) {
      router.replace({ pathname: '/sign-in', params: { returnTo: pathname } });
    }
    else if (routeGroup === '(admin)' && role !== 'admin') router.replace('/');
    else if (routeGroup === '(seller)' && !canAccessSeller) router.replace('/');
    else if (
      routeGroup === '(customer)' &&
      role !== 'customer' &&
      !(role === 'seller' && canAccessSeller)
    ) {
      router.replace('/');
    }
    else if (pathname === '/' && role === 'admin') router.replace('/admin-dashboard');
    else if (pathname === '/' && role === 'seller') router.replace('/seller-dashboard');
    else if (pathname === '/' && role === 'customer') router.replace('/market');
  }, [canAccessSeller, isLoading, pathname, role, routeGroup, router, user]);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  if (user && !role && errorMessage) {
    return (
      <View style={[styles.authRecoveryContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.authRecoveryEyebrow, { color: colors.primary }]}>MAVORA ACCOUNT</Text>
        <Text style={[styles.authRecoveryTitle, { color: colors.textPrimary }]}>We couldn’t load your account</Text>
        <Text accessibilityRole="alert" style={[styles.authRecoveryMessage, { color: colors.danger }]}>
          {errorMessage}
        </Text>
        <Text style={[styles.authRecoveryHint, { color: colors.textSecondary }]}>
          Your sign-in succeeded, but MAVORA could not verify your profile and role. Retry, or sign out and check the Supabase profile setup.
        </Text>
        <Pressable
          accessibilityRole="button"
          style={[styles.authRecoveryPrimary, { backgroundColor: colors.primary }]}
          onPress={() => void refreshProfile()}>
          <Text style={styles.authRecoveryPrimaryText}>Retry profile check</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={styles.authRecoverySecondary}
          onPress={() => void signOut()}>
          <Text style={[styles.authRecoverySecondaryText, { color: colors.textSecondary }]}>Sign out</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="faq" options={{ headerShown: false }} />
      <Stack.Screen name="about" options={{ headerShown: false }} />
      <Stack.Screen name="market" options={{ headerShown: false }} />
      <Stack.Screen name="(guest)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(customer)" options={{ headerShown: false }} />
      <Stack.Screen name="(seller)" options={{ headerShown: false }} />
      <Stack.Screen name="(admin)" options={{ headerShown: false }} />
      <Stack.Screen name="(marketplace)" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  authRecoveryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authRecoveryEyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 10,
  },
  authRecoveryTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  authRecoveryMessage: {
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 560,
  },
  authRecoveryHint: {
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 560,
    marginTop: 10,
    marginBottom: 20,
  },
  authRecoveryPrimary: {
    minHeight: 48,
    minWidth: 220,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 18,
  },
  authRecoveryPrimaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  authRecoverySecondary: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 8,
  },
  authRecoverySecondaryText: {
    fontWeight: '600',
  },
});
