import { Pressable } from 'react-native';

import type { ThemeColor } from '@/designSystem/abstracts/colors';
import type { IconSize } from '@/designSystem/abstracts/layout';
import { Icon, type IconName } from '@/designSystem/components/Icon/Icon';
import { styles } from '@/designSystem/components/HeaderButton/HeaderButton.style';

type HeaderButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: IconSize;
  color?: ThemeColor;
  flipped?: boolean;
};

export function HeaderButton({ icon, label, onPress, size, color, flipped }: HeaderButtonProps) {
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
