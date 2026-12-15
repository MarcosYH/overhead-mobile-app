import { Image } from 'expo-image';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import type { IconSize } from '@/designSystem/abstracts/layout';
import { iconStyle } from '@/designSystem/components/Icon/Icon.style';

export type IconName = keyof typeof IconFiles;

type IconProps = {
  name: IconName;
  size?: IconSize;
  color?: ThemeColor;
  flipped?: boolean;
};

export function Icon({ name, size = 'medium', color = 'titleWhite', flipped = false }: IconProps) {
  return (
    <Image source={IconFiles[name]} tintColor={Colors[color]} contentFit="contain" style={iconStyle(size, flipped)} />
  );
}

const IconFiles = {
  back: require('@/assets/icons/back.svg'),
  chevron: require('@/assets/icons/chevron.svg'),
  close: require('@/assets/icons/close.svg'),
  filters: require('@/assets/icons/filters.svg'),
  launch: require('@/assets/icons/launch.svg'),
  tabGlobe: require('@/assets/icons/tabGlobe.svg'),
  tabLaunches: require('@/assets/icons/tabLaunches.svg'),
  tabOverhead: require('@/assets/icons/tabOverhead.svg'),
  tabProfile: require('@/assets/icons/tabProfile.svg'),
} as const;
