import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, IconSizes, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
    paddingVertical: Spacing.medium,
  },
  indicator: {
    width: IconSizes.small,
    height: IconSizes.small,
    borderWidth: BorderWidths.regular,
    borderRadius: Radius.small,
    borderColor: Colors.textLighter,
  },
  selected: {
    backgroundColor: Colors.textLighter,
  },
});
