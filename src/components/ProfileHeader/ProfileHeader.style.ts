import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { AvatarSize, ProfileLogoSize, Radius, Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.huge,
    paddingVertical: Spacing.small,
  },
  avatar: {
    width: AvatarSize,
    height: AvatarSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    backgroundColor: Colors.backgroundSecond,
  },
  logo: ProfileLogoSize,
  lines: {
    flex: 1,
    gap: Spacing.small,
  },
});
