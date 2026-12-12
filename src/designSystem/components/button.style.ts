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
  pressed: {
    opacity: 0.7,
  },
});
