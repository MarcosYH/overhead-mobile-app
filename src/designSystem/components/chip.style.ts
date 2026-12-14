import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.small,
    borderRadius: Radius.medium,
    borderWidth: BorderWidths.thin,
    borderColor: Colors.backgroundSecond,
  },
  selected: {
    borderColor: Colors.textLighter,
  },
  pressed: {
    opacity: 0.7,
  },
});
