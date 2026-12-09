export type FontRole = keyof typeof Fonts;
export type FontWeight = keyof typeof Weights;
export type FontSize = keyof typeof FontSizes;
export type FontName = `${(typeof Fonts)[FontRole]}-${(typeof Weights)[FontWeight]}${'' | 'Italic'}`;

export const Fonts = {
  title: 'Quicksand',
  body: 'Roboto',
  label: 'SpaceGrotesk',
  data: 'DMMono',
} as const;

export const Weights = {
  light: 'Light',
  regular: 'Regular',
  medium: 'Medium',
  bold: 'Bold',
} as const;

export const FontSizes = {
  tiny: 11,
  small: 13,
  base: 15,
  medium: 17,
  large: 20,
  huge: 26,
} as const;
