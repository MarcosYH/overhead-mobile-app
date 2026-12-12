import { Pressable } from 'react-native';

import { styles } from '@/designSystem/components/button.style';
import { Typography } from '@/designSystem/components/typography';

type ButtonProps = {
  label: string;
  onPress: () => void;
};

export function Button({ label, onPress }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Typography variant="label" color="titleWhite">
        {label}
      </Typography>
    </Pressable>
  );
}
