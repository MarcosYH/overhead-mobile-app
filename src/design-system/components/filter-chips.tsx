import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Type } from '../tokens';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  color?: string;
  count?: number;
};

type Props<T extends string> = {
  options: ChipOption<T>[];
  selected: T[];
  onPress: (value: T) => void;
};

export function FilterChips<T extends string>({ options, selected, onPress }: Props<T>) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const active = selected.includes(option.value);
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onPress(option.value)}
            style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}>
            {option.color && <View style={[styles.dot, { backgroundColor: option.color }]} />}
            <Text style={[styles.label, active && styles.labelActive]}>{option.label}</Text>
            {option.count !== undefined && (
              <Text style={[styles.count, active && styles.labelActive]}>{option.count}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  label: {
    ...Type.label,
    color: Colors.text,
  },
  labelActive: {
    color: Colors.background,
  },
  count: {
    ...Type.data,
    color: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
});
