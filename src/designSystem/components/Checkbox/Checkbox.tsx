import { Pressable, View } from 'react-native';

import { styles } from '@/designSystem/components/Checkbox/Checkbox.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

export type CheckboxProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export function Checkbox({ label, selected, onPress }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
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
