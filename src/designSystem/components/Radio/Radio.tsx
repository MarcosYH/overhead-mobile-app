import { Pressable, View } from 'react-native';

import type { CheckboxProps } from '@/designSystem/components/Checkbox/Checkbox';
import { styles } from '@/designSystem/components/Radio/Radio.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

export function Radio({ label, selected, onPress }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={styles.option}>
      <View style={[styles.indicator, selected && styles.selected]} />
      <Typography variant="label" color="titleWhite">
        {label}
      </Typography>
    </Pressable>
  );
}
