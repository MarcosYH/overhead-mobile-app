import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  hitSlop: {
    top: Spacing.medium,
    bottom: Spacing.medium,
    left: Spacing.medium,
    right: Spacing.medium,
  },
  pressed: {
    opacity: 0.6,
  },
  flipped: {
    transform: [{ scaleX: -1 }],
  },
});
