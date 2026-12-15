import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  column: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: Spacing.tiny,
    marginLeft: Spacing.huge,
    paddingVertical: Spacing.tiny,
    borderRadius: Radius.full,
    backgroundColor: Colors.backgroundDarkerGlass,
  },
  zoom: {
    gap: Spacing.large,
    paddingHorizontal: Spacing.tiny,
    paddingVertical: Spacing.small,
  },
});
