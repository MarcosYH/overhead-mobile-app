import { Image } from 'expo-image';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable } from 'react-native';

import { iconFrames, styles } from '@/components/TabBarItem/TabBarItem.style';
import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { IconFiles, type IconName } from '@/designSystem/base/icons';
import { Typography } from '@/designSystem/components/Typography/Typography';

type TabBarItemProps = Omit<TabTriggerSlotProps, 'ref'> & {
  label: string;
  icon: IconName;
  iconFrame?: keyof typeof iconFrames;
};

export function TabBarItem({ label, icon, iconFrame = 'square', isFocused, ...triggerProps }: TabBarItemProps) {
  const tone: ThemeColor = isFocused ? 'textLighter' : 'titleWhite';
  return (
    <Pressable {...triggerProps} style={[styles.item, isFocused && styles.active]}>
      <Image source={IconFiles[icon]} tintColor={Colors[tone]} style={iconFrames[iconFrame]} />
      <Typography variant="caption" color={tone}>
        {label}
      </Typography>
    </Pressable>
  );
}
