import { Pressable } from 'react-native';

import { styles } from '@/designSystem/components/Button/Button.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type ButtonProps = {
  label: string;
  onPress: () => void;
  primary?: boolean;
};

export function Button({ label, onPress, primary = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.primary, pressed && styles.pressed]}>
      <Typography variant="label" color={primary ? 'backgroundDarker' : 'titleWhite'}>
        {label}
      </Typography>
    </Pressable>
  );
}
