import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Radius, Spacing } from '@/design-system';
import type { ToggleableKind } from '@/types';
import { KindPlurals } from '@/utils';

const ROWS: { kind: ToggleableKind; dot: number }[] = [
  { kind: 'aircraft', dot: require('@/assets/icons/dot-aircraft.svg') },
  { kind: 'satellite', dot: require('@/assets/icons/dot-satellite.svg') },
  { kind: 'debris', dot: require('@/assets/icons/dot-debris.svg') },
];

type Props = {
  counts: Record<ToggleableKind, number>;
  visible: Record<ToggleableKind, boolean>;
  onToggle: (kind: ToggleableKind) => void;
};

export function KindLegend({ counts, visible, onToggle }: Props) {
  return (
    <View style={styles.container}>
      {ROWS.map((row) => (
        <Pressable
          key={row.kind}
          accessibilityRole="button"
          accessibilityLabel={`${KindPlurals[row.kind]} : ${counts[row.kind]}, ${visible[row.kind] ? 'affichés' : 'masqués'}`}
          onPress={() => onToggle(row.kind)}
          style={[styles.row, !visible[row.kind] && styles.hidden]}>
          <Text style={styles.label}>{KindPlurals[row.kind]}</Text>
          <Text style={styles.count}>{counts[row.kind]}</Text>
          <Image source={row.dot} style={styles.dot} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    gap: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  hidden: {
    opacity: 0.4,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: 16,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  count: {
    fontFamily: FontFamily.monoMedium,
    fontSize: 18,
    lineHeight: 18,
    color: Colors.accent,
    marginRight: 5,
  },
  dot: {
    width: 14,
    height: 14,
  },
});
