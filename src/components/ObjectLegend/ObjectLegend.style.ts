import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  legend: {
    alignItems: 'flex-end',
    gap: Spacing.tiny,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
  },
});
