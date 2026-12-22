/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform, StyleSheet } from 'react-native';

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

interface MavoraColorSet {
  primary: string;
  primaryDark: string;
  secondary: string;
  admin: string;
  background: string;
  backgroundDark: string;
  surface: string;
  surfaceDark: string;
  surfaceAlt: string;
  textPrimary: string;
  textPrimaryDark: string;
  textSecondary: string;
  textSecondaryDark: string;
  divider: string;
  dividerDark: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

const baseMavoraColors: MavoraColorSet = {
  primary: MavoraLightTheme.primary,
  primaryDark: MavoraLightTheme.primaryDark,
  secondary: MavoraLightTheme.secondary,
  admin: MavoraLightTheme.admin,
  background: MavoraLightTheme.background,
  backgroundDark: MavoraDarkTheme.background,
  surface: MavoraLightTheme.surface,
  surfaceDark: MavoraDarkTheme.surface,
  surfaceAlt: MavoraLightTheme.surfaceAlt,
  textPrimary: MavoraLightTheme.textPrimary,
  textPrimaryDark: MavoraDarkTheme.textPrimary,
  textSecondary: MavoraLightTheme.textSecondary,
  textSecondaryDark: MavoraDarkTheme.textSecondary,
  divider: MavoraLightTheme.divider,
  dividerDark: MavoraDarkTheme.divider,
  success: MavoraLightTheme.success,
  warning: MavoraLightTheme.warning,
  danger: MavoraLightTheme.danger,
  info: MavoraLightTheme.info,
};

let activeIsDark = false;

/** Called by the theme provider before rendering so every screen reads one palette. */
export function setActiveMavoraTheme(isDark: boolean) {
  activeIsDark = isDark;
}

export function getActiveMavoraTheme(): MavoraThemePalette {
  return activeIsDark ? MavoraDarkTheme : MavoraLightTheme;
}

const DARK_COLOR_KEYS: Partial<Record<keyof MavoraColorSet, keyof MavoraThemePalette>> = {
  primary: 'primary',
  primaryDark: 'primaryDark',
  secondary: 'secondary',
  admin: 'admin',
  background: 'background',
  surface: 'surface',
  surfaceAlt: 'surfaceAlt',
  textPrimary: 'textPrimary',
  textSecondary: 'textSecondary',
  divider: 'divider',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
};

/**
 * Live color map for code that reads MavoraColors inside a render.
 * Styles created with StyleSheet.create also resolve through the active palette
 * (see the StyleSheet.create patch below), so all existing screens follow the
 * Light/Dark picker without rewriting every style file.
 */
export const MavoraColors: MavoraColorSet = new Proxy(baseMavoraColors, {
  get(target, property: string | symbol) {
    if (activeIsDark && typeof property === 'string') {
      const paletteKey = DARK_COLOR_KEYS[property as keyof MavoraColorSet];
      if (paletteKey) return MavoraDarkTheme[paletteKey];
    }
    return target[property as keyof MavoraColorSet];
  },
});

export const MavoraRoleAccents = {
  customer: { light: '#E8622C', dark: '#F58B58' },
  seller: { light: '#1F7A5C', dark: '#3FAF87' },
  admin: { light: '#2B3A67', dark: '#8FA2E0' },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// ─────────────────────────────────────────────
// Global light/dark style support
// ─────────────────────────────────────────────

type StyleObject = Record<string, unknown>;
type ColorToken = Exclude<keyof MavoraThemePalette, 'isDark'>;

const BRAND_TOKENS: Record<string, ColorToken> = {
  '#e8622c': 'primary',
  '#f07a48': 'primary',
  '#c44e1f': 'primaryDark',
  '#1f7a5c': 'secondary',
  '#3faf87': 'secondary',
  '#087f73': 'secondary',
  '#008f83': 'secondary',
  '#2b3a67': 'admin',
  '#8fa2e0': 'admin',
  '#d1453b': 'danger',
  '#f0645a': 'danger',
  '#8b3029': 'danger',
  '#8c5d00': 'warning',
  '#9a6b00': 'warning',
  '#153b32': 'secondary',
  '#2e9e5b': 'success',
  '#4cc27d': 'success',
  '#e0a72e': 'warning',
  '#f0bd4a': 'warning',
  '#3e7cb1': 'info',
  '#6fa8dc': 'info',
  '#1d6fa5': 'info',
  '#4659a4': 'admin',
  '#c2410c': 'primary',
  '#dc2626': 'danger',
  '#b91c1c': 'danger',
  '#16a34a': 'success',
  '#d97706': 'warning',
};

const TEXT_TOKENS: Record<string, ColorToken> = {
  '#23201d': 'textPrimary',
  '#f5f5f5': 'textPrimary',
  '#252525': 'textPrimary',
  '#292929': 'textPrimary',
  '#1a1a1a': 'textPrimary',
  '#6f6863': 'textSecondary',
  '#a8a8ad': 'textSecondary',
  '#64748b': 'textSecondary',
  '#7b8588': 'textSecondary',
  '#8a817a': 'textSecondary',
  '#879094': 'textSecondary',
  '#9a938c': 'textSecondary',
  '#97908a': 'textSecondary',
  '#5f5954': 'textSecondary',
  '#60646c': 'textSecondary',
  '#475569': 'textSecondary',
  '#94a3b8': 'textSecondary',
  '#7c5a47': 'textSecondary',
  '#557065': 'textSecondary',
  '#527082': 'textSecondary',
  '#5e678c': 'textSecondary',
  '#7c746c': 'textSecondary',
  '#a9a199': 'textSecondary',
  '#b8afa6': 'textSecondary',
  '#948c84': 'textSecondary',
  '#0f2c3f': 'textPrimary',
  '#15352a': 'textPrimary',
  '#1e2547': 'textPrimary',
  '#3b1d0e': 'textPrimary',
};

const BACKGROUND_TOKENS: Record<string, ColorToken> = {
  '#faf8f5': 'background',
  '#121212': 'background',
  '#f5f7f8': 'background',
  '#f4f6f5': 'background',
  '#fbfaf8': 'background',
  '#f7f8fb': 'background',
  '#f1f7fb': 'background',
  '#fff7ed': 'background',
  '#f3f8f4': 'background',
  '#f5f6fc': 'background',
  '#ffffff': 'surface',
  '#fff': 'surface',
  '#1c1c1e': 'surface',
  '#fcfbfa': 'surface',
  '#f7f5f2': 'surfaceAlt',
  '#f7f6f4': 'surfaceAlt',
  '#f3f5f5': 'surfaceAlt',
  '#f8fafa': 'surfaceAlt',
  '#f7f2ed': 'surfaceAlt',
  '#f5f3f0': 'surfaceAlt',
  '#f3efea': 'surfaceAlt',
  '#f0f0f3': 'surfaceAlt',
  '#f2efed': 'surfaceAlt',
  '#f2efec': 'surfaceAlt',
  '#262628': 'surfaceAlt',
  '#f9fafb': 'surfaceAlt',
  '#fafafa': 'surfaceAlt',
  '#f7fbf8': 'background',
  '#fbf9f6': 'surface',
  '#fcfbf9': 'surface',
  '#f1f3f8': 'background',
  '#fffefa': 'surface',
  '#fefefe': 'surface',
  '#e7e1da': 'surfaceAlt',
  '#efe8e1': 'surfaceAlt',
  '#efeae4': 'surfaceAlt',
  '#f0ece8': 'surfaceAlt',
  '#f4f1ec': 'surfaceAlt',
  '#f1ece6': 'surfaceAlt',
};

const TINT_DARK: Record<string, string> = {
  '#fff1e9': '#3A241A',
  '#fce9e0': '#3A241A',
  '#fef3ed': '#3A241A',
  '#fff0e8': '#3A241A',
  '#fdf1e9': '#3A241A',
  '#fdece9': '#3A2321',
  '#fff3ea': '#3A241A',
  '#fdf0ea': '#3A241A',
  '#fdf0e7': '#3A241A',
  '#fff2d8': '#3A3220',
  '#fff4d9': '#3A3220',
  '#fbefd2': '#3A3220',
  '#fff1ef': '#3A2321',
  '#fff4f2': '#3A2321',
  '#fdf1ef': '#3A2321',
  '#e7f4ea': '#1E332B',
  '#eaf3ee': '#1E332B',
  '#e6f3eb': '#1E332B',
  '#e7f3ed': '#1E332B',
  '#eaf7ee': '#1E332B',
  '#e8ebf5': '#252B45',
  '#eceffd': '#252B45',
  '#f0ebfa': '#2A2440',
  '#fff5d9': '#3A3220',
  '#eaf1fa': '#1E2A38',
  '#f1f8f4': '#1E332B',
  '#e1f0e7': '#1E332B',
  '#edf6f2': '#1E332B',
  '#eef2ff': '#252B45',
  '#fee2e2': '#3A2321',
  '#fef2f2': '#3A2321',
  '#dcfce7': '#1E332B',
  '#e0f2fe': '#1E2A38',
  '#fef9c3': '#3A3220',
  '#f3e8ff': '#2A2440',
  '#fce7f3': '#3A2330',
  '#f1f5f9': '#262628',
  '#e2e8f0': '#262628',
};

const BORDER_TINT_DARK: Record<string, string> = {
  '#bfe0ce': '#2E5A47',
  '#f1c9c4': '#5A3431',
  '#f3c9c4': '#5A3431',
  '#f6d5d0': '#5A3431',
  '#f3d9c6': '#5A3B2A',
  '#d5e5db': '#2E5A47',
  '#d3e3ee': '#2C4354',
  '#dadff0': '#343B63',
  '#cfe3d9': '#2E5A47',
  '#fee2e2': '#5A3431',
  '#bbf7d0': '#2E5A47',
  '#e2e8f0': '#333336',
};

type RgbColor = { r: number; g: number; b: number };

function parseHexRgb(value: string): RgbColor | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function parseRgbFunction(value: string): (RgbColor & { a: number }) | null {
  const match = /^rgba?\(\s*([0-9]+)\s*,\s*([0-9]+)\s*,\s*([0-9]+)(?:\s*,\s*([0-9.]+))?\s*\)$/i.exec(
    value.trim(),
  );
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (![r, g, b, a].every(Number.isFinite)) return null;
  return { r, g, b, a };
}

function rgbLuminance({ r, g, b }: RgbColor): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function rgbToHsl({ r, g, b }: RgbColor): { h: number; s: number; l: number } {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const delta = max - min;
  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === red) h = (green - blue) / delta + (green < blue ? 6 : 0);
  else if (max === green) h = (blue - red) / delta + 2;
  else h = (red - green) / delta + 4;
  return { h: h * 60, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (channel: number) =>
    Math.max(0, Math.min(255, Math.round((channel + m) * 255)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Dark tint that keeps the hue of a light background color. */
function darkTintFor(color: RgbColor): string {
  const { h, s } = rgbToHsl(color);
  if (s < 0.08) return MavoraDarkTheme.surfaceAlt;
  return hslToHex(h, Math.min(0.5, Math.max(0.2, s * 0.85)), 0.18 + Math.min(0.07, s * 0.08));
}

/** Dark border color that keeps the hue of a light border. */
function darkBorderFor(color: RgbColor): string {
  const { h, s } = rgbToHsl(color);
  if (s < 0.1) return MavoraDarkTheme.divider;
  return hslToHex(h, Math.min(0.38, s * 0.75), 0.3);
}

function isWhiteColor(value: string): boolean {
  const compact = value.trim().toLowerCase().replace(/\s+/g, '');
  return (
    compact === '#ffffff' ||
    compact === '#fff' ||
    compact === 'white' ||
    compact.startsWith('rgba(255,255,255') ||
    compact.startsWith('rgb(255,255,255')
  );
}

function isBlackColor(value: string): boolean {
  const rgb = parseHexRgb(value);
  if (rgb) return rgb.r <= 8 && rgb.g <= 8 && rgb.b <= 8;
  const compact = value.trim().toLowerCase().replace(/\s+/g, '');
  return compact === 'black';
}

const BORDER_PROPERTIES = new Set([
  'borderColor',
  'borderTopColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderRightColor',
  'borderStartColor',
  'borderEndColor',
  'outlineColor',
]);

function createColorResolver(property: string, rawValue: string): (() => string) | null {
  const lower = rawValue.trim().toLowerCase();
  const paletteKey = BRAND_TOKENS[lower];
  const rgba = parseRgbFunction(rawValue);
  const rgb = parseHexRgb(lower);

  if (property === 'backgroundColor') {
    if (rgba) {
      const isLight =
        rgba.r > 225 && rgba.g > 225 && rgba.b > 225;
      if (isLight) {
        return () =>
          activeIsDark ? `rgba(28,28,30,${rgba.a})` : rawValue;
      }
      if (rgba.a < 1 && rgba.r < 90 && rgba.g < 90 && rgba.b < 90) {
        return () =>
          activeIsDark
            ? `rgba(255,255,255,${Math.min(0.12, rgba.a)})`
            : rawValue;
      }
      return null;
    }
    if (isWhiteColor(rawValue)) {
      return () => (activeIsDark ? MavoraDarkTheme.surface : rawValue);
    }
    if (paletteKey) return () => getActiveMavoraTheme()[paletteKey];
    if (TINT_DARK[lower]) {
      return () => (activeIsDark ? TINT_DARK[lower] : rawValue);
    }
    const backgroundKey = BACKGROUND_TOKENS[lower];
    if (backgroundKey) return () => getActiveMavoraTheme()[backgroundKey];
    if (rgb) {
      const luminance = rgbLuminance(rgb);
      if (luminance > 0.62) {
        return () => (activeIsDark ? darkTintFor(rgb) : rawValue);
      }
    }
    return null;
  }

  if (BORDER_PROPERTIES.has(property)) {
    if (rgba) {
      if (rgba.r > 225 && rgba.g > 225 && rgba.b > 225) {
        return () => (activeIsDark ? MavoraDarkTheme.divider : rawValue);
      }
      return null;
    }
    if (paletteKey) return () => getActiveMavoraTheme()[paletteKey];
    if (BORDER_TINT_DARK[lower]) {
      return () => (activeIsDark ? BORDER_TINT_DARK[lower] : rawValue);
    }
    if (isWhiteColor(rawValue)) {
      return () => (activeIsDark ? MavoraDarkTheme.divider : rawValue);
    }
    if (rgb) {
      const luminance = rgbLuminance(rgb);
      if (luminance > 0.5) {
        return () =>
          activeIsDark ? darkBorderFor(rgb) : rawValue;
      }
    }
    return null;
  }

  if (property === 'color' || property === 'textDecorationColor') {
    if (rgba) {
      if (rgba.r > 210 && rgba.g > 210 && rgba.b > 210) return null;
      return () =>
        activeIsDark ? `rgba(245,245,245,${rgba.a})` : rawValue;
    }
    if (isWhiteColor(rawValue)) return null;
    if (paletteKey) return () => getActiveMavoraTheme()[paletteKey];
    const textKey = TEXT_TOKENS[lower];
    if (textKey) return () => getActiveMavoraTheme()[textKey];
    if (isBlackColor(rawValue)) {
      return () => (activeIsDark ? MavoraDarkTheme.textPrimary : rawValue);
    }
    if (rgb) {
      const luminance = rgbLuminance(rgb);
      if (luminance < 0.58) {
        return () =>
          activeIsDark
            ? luminance < 0.3
              ? MavoraDarkTheme.textPrimary
              : MavoraDarkTheme.textSecondary
            : rawValue;
      }
    }
    return null;
  }

  return null;
}

function transformStyleObject(style: StyleObject): StyleObject {
  const result: StyleObject = {};
  for (const key of Object.keys(style)) {
    const value = style[key];
    if (typeof value === 'string') {
      const resolver = createColorResolver(key, value);
      if (resolver) {
        Object.defineProperty(result, key, {
          enumerable: true,
          configurable: true,
          get: resolver,
        });
        continue;
      }
    }
    result[key] = value;
  }
  return result;
}

const STYLE_PATCH_FLAG = '__mavoraThemeStylePatch';
const globalPatchStore = globalThis as unknown as Record<string, unknown>;

if (!globalPatchStore[STYLE_PATCH_FLAG]) {
  try {
    const styleSheet = StyleSheet as unknown as {
      create: (styles: Record<string, unknown>) => Record<string, unknown>;
    };
    styleSheet.create = (styles: Record<string, unknown>) => {
      const result: Record<string, unknown> = {};
      for (const name of Object.keys(styles)) {
        const style = styles[name];
        result[name] =
          style && typeof style === 'object' && !Array.isArray(style)
            ? transformStyleObject(style as StyleObject)
            : style;
      }
      return result;
    };
    globalPatchStore[STYLE_PATCH_FLAG] = true;
  } catch {
    // Keep the default StyleSheet if the runtime does not allow the patch.
  }
}

export const BUNDLED_ROUNDED_FONT = 'MavoraRounded';

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    rounded: BUNDLED_ROUNDED_FONT,
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: BUNDLED_ROUNDED_FONT,
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: BUNDLED_ROUNDED_FONT,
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
