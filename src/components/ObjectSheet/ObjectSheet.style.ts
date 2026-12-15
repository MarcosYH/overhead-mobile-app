import { StyleSheet } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { Layers, Radius, Spacing } from '@/designSystem/abstracts/layout';

const GRADIENT_ALPHA = '8C';
const GRADIENT_SPREAD = '35%';

export const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    gap: Spacing.medium,
    padding: Spacing.large,
    borderTopLeftRadius: Radius.xlarge,
    borderTopRightRadius: Radius.xlarge,
    ...Layers.raised,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  fill: {
    flex: 1,
  },
  value: {
    textAlign: 'right',
  },
});

export function sheetGradient(tone: ThemeColor) {
  return {
    experimental_backgroundImage: `linear-gradient(45deg, ${Colors[tone]}${GRADIENT_ALPHA} 0%, ${Colors.backgroundDarker} ${GRADIENT_SPREAD})`,
  };
}
