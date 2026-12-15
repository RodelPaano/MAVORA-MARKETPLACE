/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export const MavoraColors = {
  primary: '#E8622C',
  primaryDark: '#C44E1F',
  secondary: '#1F7A5C',
  admin: '#2B3A67',
  background: '#FAF8F5',
  backgroundDark: '#1A1A1A',
  surface: '#FFFFFF',
  surfaceDark: '#2C2C2C',
  textPrimary: '#23201D',
  textPrimaryDark: '#F5F5F5',
  textSecondary: '#6F6863',
  textSecondaryDark: '#A0A0A0',
  divider: '#E7E1DA',
  dividerDark: '#444444',
  success: '#2E9E5B',
  warning: '#E0A72E',
  danger: '#D1453B',
  info: '#3E7CB1',
} as const;

export type MavoraThemePalette = {
  primary: string;
  primaryDark: string;
  secondary: string;
  admin: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  divider: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  isDark: boolean;
};

export const MavoraLightTheme: MavoraThemePalette = {
  primary: '#E8622C',
  primaryDark: '#C44E1F',
  secondary: '#1F7A5C',
  admin: '#2B3A67',
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EFEA',
  textPrimary: '#23201D',
  textSecondary: '#6F6863',
  divider: '#E7E1DA',
  success: '#2E9E5B',
  warning: '#E0A72E',
  danger: '#D1453B',
  info: '#3E7CB1',
  isDark: false,
};

export const MavoraDarkTheme: MavoraThemePalette = {
  primary: '#F07A48',
  primaryDark: '#E8622C',
  secondary: '#3FAF87',
  admin: '#8FA2E0',
  background: '#121212',
  surface: '#1C1C1E',
  surfaceAlt: '#262628',
  textPrimary: '#F5F5F5',
  textSecondary: '#A8A8AD',
  divider: '#333336',
  success: '#4CC27D',
  warning: '#F0BD4A',
  danger: '#F0645A',
  info: '#6FA8DC',
  isDark: true,
};

export const MavoraRoleAccents = {
  customer: { light: '#E8622C', dark: '#F58B58' },
  seller: { light: '#1F7A5C', dark: '#3FAF87' },
  admin: { light: '#2B3A67', dark: '#8FA2E0' },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
