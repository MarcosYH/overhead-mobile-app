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
  kindSatellite: '#8972FF',
  kindDebris: '#FF7266',
  textDark: '#161412',
  surfaceLight: 'rgba(250, 249, 246, 0.8)',
  surfaceSecond: 'rgba(61, 83, 132, 0.3)',
  surfaceRaised: '#232A45',
  border: 'rgba(200, 218, 254, 0.18)',
  overlay: 'rgba(0, 0, 0, 0.6)',
  imageShade: 'rgba(23, 28, 48, 0.72)',
} as const;
