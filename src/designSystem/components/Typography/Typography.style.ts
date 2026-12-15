import type { TextStyle } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import {
  FontSizes,
  Fonts,
  Weights,
  type FontName,
  type FontRole,
  type FontSize,
  type FontWeight,
} from '@/designSystem/abstracts/fonts';

export type TextKind = keyof typeof TextKinds;
export type TextLook = {
  variant: TextKind;
  weight?: FontWeight;
  italic?: boolean;
  underline?: boolean;
  color?: ThemeColor;
};

type KindSpec = TextStyle & { role: FontRole; size: FontSize; weight: FontWeight };

export function typographyStyle({ variant, weight, italic = false, underline = false, color }: TextLook): TextStyle {
  const { role, size, weight: kindWeight, ...extra } = TextKinds[variant];
  return {
    ...extra,
    ...(color && { color: Colors[color] }),
    fontFamily: fontName(role, weight ?? kindWeight, italic),
    fontSize: FontSizes[size],
    textDecorationLine: underline ? 'underline' : 'none',
    includeFontPadding: false,
  };
}

const TextKinds = {
  screenTitle: { role: 'title', size: 'huge', weight: 'bold' },
  sectionTitle: { role: 'title', size: 'large', weight: 'bold' },
  cardTitle: { role: 'title', size: 'medium', weight: 'bold' },
  body: { role: 'body', size: 'base', weight: 'regular' },
  caption: { role: 'body', size: 'small', weight: 'regular' },
  label: { role: 'label', size: 'base', weight: 'medium' },
  overline: { role: 'label', size: 'tiny', weight: 'medium', textTransform: 'uppercase' },
  dataSmall: { role: 'data', size: 'small', weight: 'regular' },
  data: { role: 'data', size: 'base', weight: 'medium' },
  dataLarge: { role: 'data', size: 'medium', weight: 'medium' },
  countdown: { role: 'data', size: 'large', weight: 'medium' },
} as const satisfies Record<string, KindSpec>;

function fontName(role: FontRole, weight: FontWeight, italic: boolean): FontName {
  return `${Fonts[role]}-${Weights[weight]}${italic ? 'Italic' : ''}`;
}
