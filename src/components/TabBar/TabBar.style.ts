import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: Spacing.small,
    backgroundColor: Colors.backgroundDarker,
  },
  list: {
    flexDirection: 'row',
    gap: Spacing.tiny,
    padding: Spacing.tiny,
    borderRadius: Radius.large,
  },
});
