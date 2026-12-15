import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { ImageSizes, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  content: {
    gap: Spacing.xlarge,
    paddingHorizontal: Spacing.large,
    paddingBottom: Spacing.huge,
  },
  hero: {
    height: ImageSizes.hero,
    borderRadius: Radius.xlarge,
    backgroundColor: Colors.surfaceRaised,
  },
  heading: {
    gap: Spacing.small,
  },
  countdown: {
    flexDirection: 'row',
    gap: Spacing.medium,
  },
  map: {
    height: ImageSizes.map,
    borderRadius: Radius.large,
    backgroundColor: Colors.surfaceRaised,
  },
  credit: {
    textAlign: 'center',
  },
});
