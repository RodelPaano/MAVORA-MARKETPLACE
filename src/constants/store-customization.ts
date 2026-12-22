import { Fonts } from '@/constants/theme';

export type StoreThemeId = 'default' | 'sunset' | 'forest' | 'ocean' | 'royal';
export type StoreFontId = 'system' | 'serif' | 'rounded' | 'mono';

export type StoreTheme = {
  id: StoreThemeId;
  label: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
};

export type StoreFontOption = {
  id: StoreFontId;
  label: string;
  fontFamily: string;
};

export const STORE_THEMES: StoreTheme[] = [
  {
    id: 'default',
    label: 'Classic',
    accent: '#E8622C',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    text: '#23201D',
    muted: '#6F6863',
    border: '#E7E1DA',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    accent: '#C2410C',
    background: '#FFF7ED',
    surface: '#FFFFFF',
    text: '#3B1D0E',
    muted: '#7C5A47',
    border: '#F3D9C6',
  },
  {
    id: 'forest',
    label: 'Forest',
    accent: '#1F7A5C',
    background: '#F3F8F4',
    surface: '#FFFFFF',
    text: '#15352A',
    muted: '#557065',
    border: '#D5E5DB',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    accent: '#1D6FA5',
    background: '#F1F7FB',
    surface: '#FFFFFF',
    text: '#0F2C3F',
    muted: '#527082',
    border: '#D3E3EE',
  },
  {
    id: 'royal',
    label: 'Royal',
    accent: '#4659A4',
    background: '#F5F6FC',
    surface: '#FFFFFF',
    text: '#1E2547',
    muted: '#5E678C',
    border: '#DADDF0',
  },
];

export const STORE_FONTS: StoreFontOption[] = [
  { id: 'system', label: 'Simple', fontFamily: Fonts.sans },
  { id: 'serif', label: 'Classic Serif', fontFamily: Fonts.serif },
  { id: 'rounded', label: 'Soft Rounded', fontFamily: Fonts.rounded },
  { id: 'mono', label: 'Modern Mono', fontFamily: Fonts.mono },
];

export function normalizeStoreTheme(value: string | null | undefined): StoreThemeId {
  return STORE_THEMES.some((item) => item.id === value) ? (value as StoreThemeId) : 'default';
}

export function normalizeStoreFont(value: string | null | undefined): StoreFontId {
  return STORE_FONTS.some((item) => item.id === value) ? (value as StoreFontId) : 'system';
}

export function getStoreTheme(value: string | null | undefined): StoreTheme {
  const id = normalizeStoreTheme(value);
  return STORE_THEMES.find((item) => item.id === id) ?? STORE_THEMES[0];
}

export function getStoreFontFamily(value: string | null | undefined): string {
  const id = normalizeStoreFont(value);
  return (STORE_FONTS.find((item) => item.id === id) ?? STORE_FONTS[0]).fontFamily;
}

export type StoreThemePalette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
};

type StoreDarkPalette = Omit<
  StoreThemePalette,
  'accentSoft' | 'success' | 'successSoft'
>;

const DARK_STORE_PALETTES: Record<StoreThemeId, StoreDarkPalette> = {
  default: {
    background: '#171412',
    surface: '#221D1A',
    surfaceAlt: '#2B2521',
    border: '#3B322C',
    text: '#F7F1EC',
    muted: '#B9ACA2',
    accent: '#F58B58',
  },
  sunset: {
    background: '#1F120A',
    surface: '#2D1A10',
    surfaceAlt: '#3A2215',
    border: '#553322',
    text: '#FFF1E5',
    muted: '#D6AD92',
    accent: '#F97316',
  },
  forest: {
    background: '#0F1A16',
    surface: '#16261F',
    surfaceAlt: '#1E332A',
    border: '#2C4A3C',
    text: '#EEF8F2',
    muted: '#A9C7B8',
    accent: '#3FAF87',
  },
  ocean: {
    background: '#0E1820',
    surface: '#142530',
    surfaceAlt: '#1B3343',
    border: '#294A5F',
    text: '#EDF7FD',
    muted: '#A5C3D6',
    accent: '#4AA3D8',
  },
  royal: {
    background: '#131526',
    surface: '#1B1F38',
    surfaceAlt: '#252B4C',
    border: '#39416F',
    text: '#F0F2FF',
    muted: '#B3BCE0',
    accent: '#7F95E8',
  },
};

/**
 * Theme palette for store views. The seller's saved theme is always used.
 * In dark mode each store theme keeps its own dark colors and accent so every
 * choice stays clearly different and readable.
 */
export function getStoreThemePalette(
  value: string | null | undefined,
  isDark: boolean,
): StoreThemePalette {
  const storeTheme = getStoreTheme(value);
  if (!isDark) {
    return {
      background: storeTheme.background,
      surface: storeTheme.surface,
      surfaceAlt: storeTheme.background,
      border: storeTheme.border,
      text: storeTheme.text,
      muted: storeTheme.muted,
      accent: storeTheme.accent,
      accentSoft: `${storeTheme.accent}1A`,
      success: storeTheme.accent,
      successSoft: `${storeTheme.accent}14`,
    };
  }
  const dark = DARK_STORE_PALETTES[storeTheme.id];
  return {
    ...dark,
    accentSoft: `${dark.accent}26`,
    success: dark.accent,
    successSoft: `${dark.accent}1F`,
  };
}
