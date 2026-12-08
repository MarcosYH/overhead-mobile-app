import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Colors, Radius } from '@/constants/theme';

import type { MapStyle } from './globe-html';

type Props = {
  onZoom: (factor: number) => void;
  mapStyle: MapStyle;
  onToggleStyle: () => void;
};

/** Map / satellite switch and + / − buttons over the globe (pinch-to-zoom still works). */
export function GlobeControls({ onZoom, mapStyle, onToggleStyle }: Props) {
  return (
    <View style={styles.column}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={mapStyle === 'map' ? 'Afficher la vue satellite' : 'Afficher le plan'}
        onPress={onToggleStyle}
        style={({ pressed }) => [styles.group, styles.button, pressed && styles.pressed]}>
        <Icon name={mapStyle === 'map' ? 'satelliteView' : 'mapView'} size={18} color={Colors.text} />
        <Text style={styles.styleLabel}>{mapStyle === 'map' ? 'Satellite' : 'Plan'}</Text>
      </Pressable>
      <View style={styles.group}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zoomer"
          onPress={() => onZoom(2)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.label}>+</Text>
        </Pressable>
        <View style={styles.separator} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dézoomer"
          onPress={() => onZoom(0.5)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.label}>−</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    gap: 8,
  },
  group: {
    borderRadius: Radius.medium,
    backgroundColor: 'rgba(13,13,13,0.9)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  button: {
    width: 52,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
  },
  pressed: {
    backgroundColor: Colors.surfaceRaised,
  },
  label: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '400',
    lineHeight: 26,
  },
  styleLabel: {
    color: Colors.textSecondary,
    fontSize: 9,
    fontWeight: '600',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
});
