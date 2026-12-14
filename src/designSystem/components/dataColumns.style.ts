import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    gap: Spacing.large,
  },
  left: {
    flex: 3,
    gap: Spacing.medium,
  },
  right: {
    flex: 2,
    gap: Spacing.small,
  },
});
