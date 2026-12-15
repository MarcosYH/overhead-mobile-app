import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

const ButtonHeight = 35;

export const styles = StyleSheet.create({
  button: {
    height: ButtonHeight,
    paddingHorizontal: Spacing.small,
    borderRadius: Radius.full,
    backgroundColor: Colors.titleWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
