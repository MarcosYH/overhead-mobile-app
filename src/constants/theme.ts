import { Platform } from 'react-native';

import type { ObjectKind } from '@/types/sky';

/**
 * Monochrome palette: black and white UI, whatever the system setting.
 * Colour is only used to tell object families apart (see KindColors) and for states.
 */
export const Colors = {
  background: '#000000',
  surface: '#0D0D0D',
  surfaceRaised: '#1A1A1A',
  border: '#262626',
  text: '#FAFAFA',
  textSecondary: '#A3A3A3',
  textMuted: '#666666',
  /** Primary actions: white button with black text */
  accent: '#FFFFFF',
  onAccent: '#000000',
  warning: '#F5A524',
  danger: '#F87171',
  success: '#4ADE80',
} as const;

/** One colour per object family, used everywhere (globe, list, altitude cut, compass). */
export const KindColors: Record<ObjectKind, string> = {
  iss: '#F5A524',
  aircraft: '#4ADE80',
  satellite: '#60A5FA',
  debris: '#A3A3A3',
};

/** The user on the globe and in the altitude cut. */
export const UserColor = '#FFFFFF';

export const KindLabels: Record<ObjectKind, string> = {
  iss: 'ISS',
  aircraft: 'Avion',
  satellite: 'Satellite',
  debris: 'Débris',
};

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
} as const;

export const Radius = {
  small: 8,
  medium: 14,
  large: 20,
  pill: 999,
} as const;

/** Native tabs are drawn over the screen content: space to keep free at the bottom. */
export const BottomTabInset = Platform.select({ ios: 56, android: 80 }) ?? 0;

export const Fonts = {
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
};
