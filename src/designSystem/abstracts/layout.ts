import { Platform } from 'react-native';

export const Spacing = {
  tiny: 4,
  small: 8,
  medium: 12,
  large: 16,
  xlarge: 24,
  huge: 32,
} as const;

export const Radius = {
  small: 4,
  medium: 8,
  large: 12,
  xlarge: 20,
  full: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;

export const MaxContentWidth = 800;
