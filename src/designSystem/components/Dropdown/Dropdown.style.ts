import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { IconSizes, Layers, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  trigger: {
    ...Layers.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radius.full,
    backgroundColor: Colors.backgroundDarkerGlass,
  },
  icon: {
    width: IconSizes.small,
    height: IconSizes.small,
  },
  anchor: {
    position: 'absolute',
    top: 50,
    left: 10,
    alignItems: 'flex-start',
    pointerEvents: 'box-none',
    ...Layers.raised,
  },
  panel: {
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radius.large,
    backgroundColor: Colors.backgroundDarker,
  },
});
