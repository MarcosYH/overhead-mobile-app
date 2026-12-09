import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, Radius, Spacing } from '@/design-system';
import { formatAltitude } from '@/utils';

export type AltitudeLayer = {
  key: string;
  label: string;
  altitudeKm: number;
  count: number;
  color: string;
  hint?: string;
};

type Props = {
  layers: AltitudeLayer[];
  onPressLayer?: (layer: AltitudeLayer) => void;
};

const MAX_DOTS = 24;

// Layers are evenly spaced (non-linear scale) so that 11 km and 36 000 km both stay readable.
export function AltitudeScale({ layers, onPressLayer }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.axis} />
      {layers.map((layer) => {
        const empty = layer.count === 0;
        return (
          <Pressable
            key={layer.key}
            disabled={!onPressLayer || empty}
            onPress={() => onPressLayer?.(layer)}
            accessibilityRole="button"
            accessibilityLabel={`${layer.label}, ${formatAltitude(layer.altitudeKm)}, ${layer.count} objets`}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View
              style={[
                styles.marker,
                { backgroundColor: empty ? Colors.surfaceRaised : layer.color, borderColor: layer.color },
              ]}
            />
            <View style={[styles.content, empty && styles.empty]}>
              <View style={styles.header}>
                <Text style={styles.altitude}>{formatAltitude(layer.altitudeKm)}</Text>
                <Text style={[styles.count, { color: layer.color }]}>{layer.count}</Text>
              </View>
              <Text style={[styles.label, { color: layer.color }]}>{layer.label}</Text>
              {layer.hint ? <Text style={styles.hint}>{layer.hint}</Text> : null}
              {layer.count > 0 && (
                <View style={styles.dots}>
                  {Array.from({ length: Math.min(layer.count, MAX_DOTS) }, (_, i) => (
                    <View key={i} style={[styles.dot, { backgroundColor: layer.color }]} />
                  ))}
                  {layer.count > MAX_DOTS && <Text style={styles.more}>+{layer.count - MAX_DOTS}</Text>}
                </View>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const MARKER = 16;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  axis: {
    position: 'absolute',
    left: Spacing.four + MARKER / 2 - 1.5,
    top: MARKER,
    bottom: MARKER,
    width: 3,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  marker: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    borderWidth: 2,
    marginTop: Spacing.three,
  },
  content: {
    flex: 1,
    gap: 2,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  empty: {
    opacity: 0.45,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  altitude: {
    color: Colors.text,
    fontSize: 17,
    fontFamily: FontFamily.monoMedium,
  },
  count: {
    fontSize: 20,
    fontFamily: FontFamily.monoMedium,
  },
  label: {
    fontSize: 13,
    fontFamily: FontFamily.bold,
  },
  hint: {
    color: Colors.textMuted,
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  dots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.one,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  more: {
    color: Colors.textSecondary,
    fontFamily: FontFamily.medium,
    fontSize: 11,
    marginLeft: 2,
  },
});
