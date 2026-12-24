import { StyleSheet, type ViewStyle } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Layers, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  pullArea: {
    flexGrow: 0,
    ...Layers.raised,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xlarge,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.tiny,
    backgroundColor: Colors.backgroundDarker,
  },
});

export function scopeFrame(screenWidth: number): ViewStyle {
  return {
    maxWidth: screenWidth - 2 * (Spacing.xlarge + Spacing.medium),
    paddingVertical: Spacing.small,
  };
}
