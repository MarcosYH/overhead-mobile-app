import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { BorderWidths, IconSizes, Radius, Spacing } from '@/designSystem/abstracts/layout';

const ProfileIconSize = {
  width: 25,
  height: 27,
} as const;

export const styles = StyleSheet.create({
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.tiny,
    paddingVertical: Spacing.tiny,
    borderRadius: Radius.medium,
    borderWidth: BorderWidths.regular,
    borderColor: Colors.transparent,
  },
  active: {
    borderColor: Colors.textLighter,
  },
});

export const iconFrames = StyleSheet.create({
  square: {
    width: IconSizes.medium,
    height: IconSizes.medium,
  },
  profile: ProfileIconSize,
});
