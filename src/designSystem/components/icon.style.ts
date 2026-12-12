import type { ImageStyle } from 'react-native';

import { IconSizes, type IconSize } from '@/designSystem/abstracts/layout';

export function iconStyle(size: IconSize): ImageStyle {
  return { width: IconSizes[size], height: IconSizes[size] };
}
