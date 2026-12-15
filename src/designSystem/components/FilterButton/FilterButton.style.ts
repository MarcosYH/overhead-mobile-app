import { StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radius.full,
  },
  pressed: {
    opacity: 0.7,
  },
});
