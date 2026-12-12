import { Image } from 'expo-image';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import type { IconSize } from '@/designSystem/abstracts/layout';
import { iconStyle } from '@/designSystem/components/icon.style';

export type IconName = keyof typeof IconFiles;

type IconProps = {
  name: IconName;
  size?: IconSize;
  color?: ThemeColor;
};

export function Icon({ name, size = 'medium', color = 'titleWhite' }: IconProps) {
  return <Image source={IconFiles[name]} tintColor={Colors[color]} contentFit="contain" style={iconStyle(size)} />;
}

const IconFiles = {
  chevron: require('@/assets/icons/chevron.svg'),
  filters: require('@/assets/icons/filters.svg'),
  globe: require('@/assets/icons/globe.svg'),
  list: require('@/assets/icons/list.svg'),
  profile: require('@/assets/icons/profile.svg'),
  rocket: require('@/assets/icons/rocket.svg'),
} as const;
