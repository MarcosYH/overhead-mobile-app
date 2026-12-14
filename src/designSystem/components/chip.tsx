import { Pressable } from 'react-native';

import type { ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/chip.style';
import { KindDot } from '@/designSystem/components/kindDot';
import { Typography } from '@/designSystem/components/typography';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  dotColor?: ThemeColor;
  count?: number;
  multiple?: boolean;
};

export function Chip({ label, selected, onPress, dotColor, count, multiple = false }: ChipProps) {
  const color = selected ? 'textLighter' : 'textLight';
  return (
    <Pressable
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={multiple ? { checked: selected } : { selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      {dotColor && <KindDot color={dotColor} />}
      <Typography variant="label" color={color}>
        {label}
      </Typography>
      {count !== undefined && (
        <Typography variant="data" color={color}>
          {count}
        </Typography>
      )}
    </Pressable>
  );
}
