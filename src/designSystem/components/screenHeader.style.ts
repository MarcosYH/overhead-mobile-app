import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.medium,
    paddingHorizontal: Spacing.xlarge,
    paddingTop: Spacing.small,
    paddingBottom: Spacing.large,
  },
  titles: {
    flex: 1,
    gap: Spacing.tiny,
  },
});
