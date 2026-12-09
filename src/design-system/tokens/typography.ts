import { DMMono_400Regular, DMMono_500Medium } from '@expo-google-fonts/dm-mono';
import { Urbanist_500Medium, Urbanist_700Bold, Urbanist_800ExtraBold } from '@expo-google-fonts/urbanist';
import type { TextStyle } from 'react-native';

export const Fonts = {
  Urbanist_500Medium,
  Urbanist_700Bold,
  Urbanist_800ExtraBold,
  DMMono_400Regular,
  DMMono_500Medium,
};

export const FontFamily = {
  medium: 'Urbanist_500Medium',
  bold: 'Urbanist_700Bold',
  extraBold: 'Urbanist_800ExtraBold',
  mono: 'DMMono_400Regular',
  monoMedium: 'DMMono_500Medium',
} as const;

export const Type = {
  screenTitle: { fontFamily: FontFamily.extraBold, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
  button: { fontFamily: FontFamily.bold, fontSize: 20, lineHeight: 22 },
  cardTitle: { fontFamily: FontFamily.bold, fontSize: 17, lineHeight: 22 },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 20, lineHeight: 22 },
  label: { fontFamily: FontFamily.bold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 18 },
  body: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 18 },
  overline: {
    fontFamily: FontFamily.extraBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  data: { fontFamily: FontFamily.monoMedium, fontSize: 14, lineHeight: 18 },
  dataSmall: { fontFamily: FontFamily.mono, fontSize: 12, lineHeight: 16 },
  countdown: { fontFamily: FontFamily.monoMedium, fontSize: 22, lineHeight: 26 },
} satisfies Record<string, TextStyle>;
