import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Layers, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xlarge,
    ...Layers.raised,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.tiny,
    backgroundColor: Colors.backgroundDarker,
  },
});
