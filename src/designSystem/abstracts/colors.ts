export type ThemeColor = keyof typeof Colors;

export const Colors = {
  backgroundDarker: '#171C30',
  backgroundDarkerGlass: 'rgba(23, 28, 48, 0.6)',
  backgroundSecond: '#3D5384',
  titleDark: '#1A539A',
  titleWhite: '#FAF9F6',
  textLight: '#D9D9D9',
  textLighter: '#C8DAFE',
  accentGreen: '#7FB9C7',
  accentPurple: '#8972FF',
  accentOrange: '#FF7266',
  transparent: 'transparent',
} as const;
