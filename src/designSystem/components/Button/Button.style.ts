import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.backgroundSecond,
    borderRadius: Radius.medium,
    paddingHorizontal: Spacing.large,
    paddingVertical: Spacing.small,
  },
  primary: {
    backgroundColor: Colors.textLighter,
    borderRadius: Radius.full,
  },
  pressed: {
    opacity: 0.7,
  },
});
