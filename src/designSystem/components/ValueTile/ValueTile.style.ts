import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.tiny,
    paddingVertical: Spacing.small,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surfaceSecond,
  },
});
