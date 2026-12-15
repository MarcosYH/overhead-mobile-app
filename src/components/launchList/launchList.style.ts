import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    gap: Spacing.small,
    paddingHorizontal: Spacing.large,
    paddingBottom: Spacing.large,
  },
  header: {
    gap: Spacing.small,
  },
  section: {
    paddingHorizontal: Spacing.tiny,
    paddingTop: Spacing.small,
  },
  credit: {
    textAlign: 'center',
    paddingTop: Spacing.large,
  },
});
