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
