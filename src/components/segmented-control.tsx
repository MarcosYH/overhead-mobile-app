import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: ViewStyle;
  /** Buttons share the whole width (default: sized to their labels) */
  stretch?: boolean;
};

/** Pill-shaped switch between a few options (globe views, list / altitude cut). */
export function SegmentedControl<T extends string>({ options, value, onChange, style, stretch }: Props<T>) {
  return (
    <View style={[styles.container, style]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={[styles.button, stretch && styles.buttonStretch, active && styles.buttonActive]}>
            <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(13,13,13,0.9)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  button: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  buttonStretch: {
    flexGrow: 1,
    flexBasis: 0,
  },
  buttonActive: {
    backgroundColor: Colors.accent,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  labelActive: {
    color: Colors.onAccent,
  },
});
