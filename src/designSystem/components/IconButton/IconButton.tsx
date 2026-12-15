import { Image } from 'expo-image';
import { Pressable } from 'react-native';

import type { IconSize } from '@/designSystem/abstracts/layout';
import { IconFiles, type IconName } from '@/designSystem/base/icons';
import { iconFrame } from '@/designSystem/components/IconButton/IconButton.style';

type IconButtonProps = {
  icon: IconName;
  label: string;
  size: IconSize;
  onPress: () => void;
  hitSlop?: number;
};

export function IconButton({ icon, label, size, onPress, hitSlop }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={hitSlop}
      onPress={onPress}
    >
      <Image source={IconFiles[icon]} style={iconFrame(size)} />
    </Pressable>
  );
}
