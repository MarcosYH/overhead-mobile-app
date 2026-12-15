import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.tiny,
    paddingHorizontal: Spacing.small,
    paddingVertical: Spacing.tiny,
    borderRadius: Radius.full,
    borderWidth: BorderWidths.thin,
    backgroundColor: Colors.imageShade,
  },
  dot: {
    width: Spacing.small,
    height: Spacing.small,
    borderRadius: Radius.full,
  },
});
