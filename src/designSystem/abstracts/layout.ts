export type IconSize = keyof typeof IconSizes;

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

export const IconSizes = {
  small: 20,
  medium: 30,
  large: 40,
} as const;

export const BorderWidths = {
  thin: 1,
  regular: 2,
} as const;

export const Layers = {
  base: { zIndex: 0, elevation: 0 },
  raised: { zIndex: 1, elevation: 1 },
  overlay: { zIndex: 2, elevation: 2 },
  floating: { zIndex: 3, elevation: 3 },
} as const;
