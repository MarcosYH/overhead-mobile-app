import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { ImageSizes, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  list: {
    flexGrow: 1,
    gap: Spacing.small,
    paddingHorizontal: Spacing.large,
    paddingBottom: Spacing.large,
  },
  header: {
    gap: Spacing.small,
  },
  section: {
    paddingHorizontal: Spacing.tiny,
    paddingTop: Spacing.small,
  },
  thumbnail: {
    width: ImageSizes.thumbnail,
    height: ImageSizes.thumbnail,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surfaceRaised,
  },
  credit: {
    textAlign: 'center',
    paddingTop: Spacing.large,
  },
});
