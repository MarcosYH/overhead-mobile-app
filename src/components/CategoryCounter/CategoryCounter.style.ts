import { StyleSheet, type ViewStyle } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

const MarkerSize = 14;

export const styles = StyleSheet.create({
  counter: {
    alignItems: 'flex-end',
    gap: Spacing.tiny,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  marker: {
    width: MarkerSize,
    height: MarkerSize,
    borderRadius: Radius.full,
  },
});

export function markerTone(tone: ThemeColor): ViewStyle {
  return { backgroundColor: Colors[tone] };
}
