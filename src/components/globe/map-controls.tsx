import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing, Type } from '@/design-system';

type Props = {
  onLocate: () => void;
  onZoom: (factor: number) => void;
  style?: ViewStyle;
};

export function MapControls({ onLocate, onZoom, style }: Props) {
  return (
    <View style={[styles.column, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Recentrer sur ma position" onPress={onLocate} hitSlop={6}>
        <Image source={require('@/assets/icons/locate.svg')} style={styles.locate} contentFit="contain" />
      </Pressable>
      <View style={styles.zoom}>
        <ZoomButton label="+" accessibilityLabel="Zoomer" onPress={() => onZoom(2)} />
        <ZoomButton label="−" accessibilityLabel="Dézoomer" onPress={() => onZoom(0.5)} />
      </View>
    </View>
  );
}

function ZoomButton({ label, accessibilityLabel, onPress }: { label: string; accessibilityLabel: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.zoomButton, pressed && styles.pressed]}>
      <Text style={styles.zoomLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
    gap: 5,
    paddingVertical: 5,
    borderRadius: 50,
    backgroundColor: 'rgba(23,28,48,0.2)',
  },
  locate: {
    width: 40,
    height: 40,
  },
  zoom: {
    alignItems: 'center',
    gap: Spacing.five,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  zoomButton: {
    height: 35,
    minWidth: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 90,
    backgroundColor: Colors.paper,
  },
  pressed: {
    opacity: 0.8,
  },
  zoomLabel: {
    fontFamily: Type.label.fontFamily,
    fontSize: 30,
    lineHeight: 35,
    color: Colors.background,
  },
});
