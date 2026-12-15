import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.medium,
    padding: Spacing.medium,
    borderRadius: Radius.large,
  },
  pressed: {
    backgroundColor: Colors.backgroundSecond,
  },
  texts: {
    flex: 1,
    gap: Spacing.tiny,
  },
});
