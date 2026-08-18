import { Platform } from 'react-native';

/**
 * Design tokens for Calendro Center Panel.
 * Never hardcode a hex value or a magic number in a screen — import from here.
 */

export type ColorScheme = 'light' | 'dark';

export type Palette = {
  /** app background, behind everything */
  background: string;
  /** cards, sheets, headers */
  surface: string;
  /** subtle blocks inside a surface (inputs, chips, skeletons) */
  surfaceAlt: string;
  /** pressed state for surfaces */
  surfacePressed: string;

  border: string;
  borderStrong: string;
  divider: string;

  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;

  accent: string;
  accentPressed: string;
  accentSoft: string;
  onAccent: string;

  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;

  overlay: string;
  skeleton: string;
};

export const lightPalette: Palette = {
  background: '#F5F8F8',
  surface: '#FFFFFF',
  surfaceAlt: '#EFF3F3',
  surfacePressed: '#E7EDED',

  border: '#E1E8E8',
  borderStrong: '#C8D4D4',
  divider: '#EDF1F1',

  text: '#0F1F1F',
  textSecondary: '#546666',
  textMuted: '#8A9A9A',
  textInverse: '#FFFFFF',

  primary: '#185C5C',
  primaryPressed: '#124747',
  primarySoft: '#E3EEEE',
  onPrimary: '#FFFFFF',

  accent: '#FFA12E',
  accentPressed: '#E8891A',
  accentSoft: '#FFF3E2',
  onAccent: '#3A2306',

  success: '#16A34A',
  successSoft: '#E6F6EC',
  warning: '#D97706',
  warningSoft: '#FDF1E1',
  danger: '#DC2626',
  dangerSoft: '#FDEBEB',
  info: '#2563EB',
  infoSoft: '#E8EEFD',

  overlay: 'rgba(15, 31, 31, 0.45)',
  skeleton: '#E7EDED',
};

export const darkPalette: Palette = {
  background: '#0E1717',
  surface: '#152020',
  surfaceAlt: '#1D2A2A',
  surfacePressed: '#243232',

  border: '#293737',
  borderStrong: '#3A4A4A',
  divider: '#223030',

  text: '#E8F0EF',
  textSecondary: '#A3B4B3',
  textMuted: '#758685',
  textInverse: '#0F1F1F',

  primary: '#2F9A9A',
  primaryPressed: '#268585',
  primarySoft: '#16302F',
  onPrimary: '#041414',

  accent: '#FFB35C',
  accentPressed: '#E89A45',
  accentSoft: '#33240F',
  onAccent: '#241503',

  success: '#4ADE80',
  successSoft: '#12301F',
  warning: '#FBBF24',
  warningSoft: '#332612',
  danger: '#F87171',
  dangerSoft: '#3A1B1B',
  info: '#60A5FA',
  infoSoft: '#17263F',

  overlay: 'rgba(0, 0, 0, 0.6)',
  skeleton: '#1D2A2A',
};

/** 4pt base scale. Use `spacing.md`, never a raw number. */
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const fontFamily = {
  regular: 'Vazirmatn-Regular',
  medium: 'Vazirmatn-Medium',
  semibold: 'Vazirmatn-SemiBold',
  bold: 'Vazirmatn-Bold',
} as const;

/**
 * 6-step type scale. Persian text needs a slightly taller line-height than
 * Latin, so lineHeight is ~1.7x for body sizes.
 */
export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 26, lineHeight: 40 },
  title: { fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 32 },
  heading: { fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 28 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 26 },
  bodyMedium: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 26 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 22 },
  captionMedium: { fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 22 },
  tiny: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 18 },
} as const;

export type ShadowLevel = 'none' | 'sm' | 'md' | 'lg';

/** Elevation presets. Android uses `elevation`, iOS uses shadow*. */
export const shadows: Record<ShadowLevel, object> = {
  none: {},
  sm: Platform.select({
    ios: {
      shadowColor: '#0F1F1F',
      shadowOpacity: 0.06,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 2 },
    },
    android: { elevation: 1 },
    default: {},
  }) as object,
  md: Platform.select({
    ios: {
      shadowColor: '#0F1F1F',
      shadowOpacity: 0.09,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 3 },
    default: {},
  }) as object,
  lg: Platform.select({
    ios: {
      shadowColor: '#0F1F1F',
      shadowOpacity: 0.14,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 8 },
    default: {},
  }) as object,
};

/** Minimum touch target — never ship a tappable element smaller than this. */
export const hitSize = {
  min: 44,
  control: 52,
} as const;