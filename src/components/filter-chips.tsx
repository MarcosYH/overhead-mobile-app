import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export type ChipOption<T extends string> = {
  value: T;
  label: string;
  /** Family colour, shown as a small dot before the label */
  color?: string;
  count?: number;
};

type Props<T extends string> = {
  options: ChipOption<T>[];
  /** Selected values (one value for a single choice, several for toggles) */
  selected: T[];
  onPress: (value: T) => void;
};

/** Row of filter chips, used for the list filters and the globe layer toggles. */
export function FilterChips<T extends string>({ options, selected, onPress }: Props<T>) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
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
              <Text style={[styles.count, active && styles.countActive]}>{option.count}</Text>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two - 1,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    opacity: 0.55,
  },
  chipActive: {
    backgroundColor: Colors.surfaceRaised,
    borderColor: '#404040',
    opacity: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.text,
  },
  count: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  countActive: {
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.7,
  },
});
