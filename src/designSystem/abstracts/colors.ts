export type ThemeColor = keyof typeof Colors;

export const Colors = {
  backgroundDarker: '#171C30',
  backgroundSecond: '#3D5384',
  titleDark: '#1A539A',
  titleWhite: '#FAF9F6',
  textLight: '#D9D9D9',
  textLighter: '#C8DAFE',
  accentGreen: '#7FB9C7',
  accentOrange: '#FF7266',
  kindStation: '#F29A38',
} as const;
