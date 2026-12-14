import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: Colors.overlay,
  },
  sheet: {
    gap: Spacing.large,
    paddingHorizontal: Spacing.large,
    paddingTop: Spacing.large,
    borderTopLeftRadius: Radius.xlarge,
    borderTopRightRadius: Radius.xlarge,
    backgroundColor: Colors.backgroundDarker,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.small,
  },
  title: {
    flex: 1,
  },
});
