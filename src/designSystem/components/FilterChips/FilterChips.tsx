import { Pressable, View } from 'react-native';

import type { ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/FilterChips/FilterChips.style';
import { ColorDot } from '@/designSystem/components/ColorDot/ColorDot';
import { Typography } from '@/designSystem/components/Typography/Typography';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  color?: ThemeColor;
  count?: number;
};

type FilterChipsProps<T extends string> = {
  options: ChipOption<T>[];
  selected: T[];
  onPress: (value: T) => void;
};

export function FilterChips<T extends string>({ options, selected, onPress }: FilterChipsProps<T>) {
  return (
    <View style={styles.row}>
      {options.map(({ value, label, color, count }) => {
        const active = selected.includes(value);
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onPress(value)}
            style={({ pressed }) => [styles.chip, active && styles.active, pressed && styles.pressed]}>
            {color && <ColorDot color={color} />}
            <Typography variant="label" color={active ? 'backgroundDarker' : 'titleWhite'}>
              {label}
            </Typography>
            {count !== undefined && (
              <Typography variant="data" color={active ? 'backgroundDarker' : 'textLighter'}>
                {count}
              </Typography>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
