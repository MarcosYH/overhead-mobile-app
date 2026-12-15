import type { ImageStyle } from 'react-native';

import { IconSizes, type IconSize } from '@/designSystem/abstracts/layout';

export type IconName = keyof typeof IconFiles;

export function iconFrame(size: IconSize = 'medium'): ImageStyle {
  return { width: IconSizes[size], height: IconSizes[size] };
}

export const IconFiles = {
  back: require('@/assets/icons/back.svg'),
  chevron: require('@/assets/icons/chevron.svg'),
  close: require('@/assets/icons/close.svg'),
  filters: require('@/assets/icons/filters.svg'),
  launch: require('@/assets/icons/launch.svg'),
  locate: require('@/assets/icons/locate.svg'),
  tabGlobe: require('@/assets/icons/tabGlobe.svg'),
  tabLaunches: require('@/assets/icons/tabLaunches.svg'),
  tabOverhead: require('@/assets/icons/tabOverhead.svg'),
  tabProfile: require('@/assets/icons/tabProfile.svg'),
} as const;
