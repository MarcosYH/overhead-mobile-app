import { Pressable } from 'react-native';

import type { ThemeColor } from '@/designSystem/abstracts/colors';
import type { IconSize } from '@/designSystem/abstracts/layout';
import { Icon, type IconName } from '@/designSystem/components/icon';
import { styles } from '@/designSystem/components/iconButton.style';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: IconSize;
  color?: ThemeColor;
  flipped?: boolean;
};

export function IconButton({ icon, label, onPress, size, color, flipped }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={styles.hitSlop}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <Icon name={icon} size={size} color={color} flipped={flipped} />
    </Pressable>
  );
}
