import { StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  card: {
    gap: Spacing.tiny,
    paddingHorizontal: Spacing.large,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.large,
    borderRadius: Radius.xlarge,
  },
  countdown: {
    flexDirection: 'row',
    gap: Spacing.medium,
    paddingTop: Spacing.small,
    paddingHorizontal: Spacing.medium,
  },
});
