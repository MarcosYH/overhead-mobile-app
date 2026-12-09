import type { ObjectKind } from '@/types';

export const Colors = {
  background: '#171C30',
  backgroundSecond: '#3D5384',
  surface: 'rgba(61,83,132,0.3)',
  surfaceRaised: '#232A45',
  overlay: 'rgba(23,28,48,0.95)',
  border: 'rgba(200,218,254,0.18)',
  text: '#FAF9F6',
  textSecondary: '#D9D9D9',
  textMuted: '#8A93AD',
  accent: '#C8DAFE',
  highlight: '#FF7266',
  ink: '#161412',
  inkLabel: '#1A539A',
  paper: '#FAF9F6',
  paperSoft: 'rgba(250,249,246,0.8)',
  success: '#40E996',
  warning: '#F29A38',
  danger: '#FF7266',
} as const;

export const KindColors: Record<ObjectKind, string> = {
  iss: '#F29A38',
  aircraft: '#7FB9C7',
  satellite: '#8972FF',
  debris: '#FF7266',
};

export const UserColor = '#4277DB';
