import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: Radius.xlarge,
    backgroundColor: Colors.surfaceRaised,
  },
  pressed: {
    opacity: 0.85,
  },
  shade: {
    gap: Spacing.tiny,
    paddingHorizontal: Spacing.large,
    paddingTop: Spacing.medium,
    paddingBottom: Spacing.large,
    backgroundColor: Colors.imageShade,
  },
  countdown: {
    flexDirection: 'row',
    gap: Spacing.medium,
    paddingTop: Spacing.small,
  },
  date: {
    paddingTop: Spacing.small,
  },
});
