import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  card: {
    gap: Spacing.medium,
    padding: Spacing.large,
    borderRadius: Radius.large,
    backgroundColor: Colors.surfaceLight,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  label: {
    flex: 1,
  },
});
