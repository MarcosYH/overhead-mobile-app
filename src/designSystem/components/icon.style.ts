import type { ImageStyle } from 'react-native';

import { IconSizes, type IconSize } from '@/designSystem/abstracts/layout';

export function iconStyle(size: IconSize, flipped: boolean): ImageStyle {
  return {
    width: IconSizes[size],
    height: IconSizes[size],
    transform: flipped ? [{ scaleX: -1 }] : [],
  };
}
