import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.small,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radius.full,
    borderWidth: BorderWidths.thin,
    borderColor: Colors.border,
  },
  active: {
    backgroundColor: Colors.textLighter,
    borderColor: Colors.textLighter,
  },
  pressed: {
    opacity: 0.7,
  },
});
