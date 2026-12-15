import { Image } from 'expo-image';
import { Pressable } from 'react-native';

import type { IconSize } from '@/designSystem/abstracts/layout';
import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { IconFiles, iconFrame, type IconName } from '@/designSystem/base/icons';
import { styles } from '@/designSystem/components/IconButton/IconButton.style';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  size?: IconSize;
  color?: ThemeColor;
  flipped?: boolean;
};

export function IconButton({ icon, label, onPress, size, color = 'titleWhite', flipped = false }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={styles.hitSlop}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}>
      <Image
        source={IconFiles[icon]}
        tintColor={Colors[color]}
        style={[iconFrame(size), flipped && styles.flipped]}
      />
    </Pressable>
  );
}
