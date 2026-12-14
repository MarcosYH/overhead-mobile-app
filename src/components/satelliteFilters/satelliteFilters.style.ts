import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  section: {
    gap: Spacing.small,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  actions: {
    alignItems: 'flex-end',
  },
});
