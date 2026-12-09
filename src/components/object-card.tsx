import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, KindBadge, Radius, Spacing, Type } from '@/design-system';
import type { SkyObject } from '@/types';
import { cardinalShort, formatAltitude, formatDistance } from '@/utils';

type Props = {
  object: SkyObject;
  subtitle?: string;
  favorite?: boolean;
  onPress: (id: string) => void;
};

export function describeObject(object: SkyObject): string {
  const altitude = formatAltitude(object.altitudeKm);
  if (object.kind === 'aircraft') {
    if (object.route) {
      return `${object.route.origin.city} → ${object.route.destination.city} · ${altitude}`;
    }
    return [altitude, formatDistance(object.groundDistanceKm), object.country].filter(Boolean).join(' · ');
  }
  const position =
    object.elevationDeg >= 0
      ? `${Math.round(object.elevationDeg)}° ${cardinalShort(object.azimuthDeg)}`
      : 'sous l’horizon';
  return `${altitude} · ${position}`;
}

export const ObjectCard = memo(function ObjectCard({ object, subtitle, favorite, onPress }: Props) {
  const second = subtitle ?? describeObject(object);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${object.name}, ${second}`}
      onPress={() => onPress(object.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <KindBadge kind={object.kind} />
      <View style={styles.texts}>
        <Text style={styles.name} numberOfLines={1}>
          {favorite ? '★ ' : ''}
          {object.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {second}
        </Text>
      </View>
      <Image source={require('@/assets/icons/chevron.svg')} style={styles.chevron} contentFit="contain" />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    marginHorizontal: Spacing.five,
    borderRadius: Radius.lg,
  },
  pressed: {
    backgroundColor: Colors.surface,
  },
  texts: {
    flex: 1,
    gap: Spacing.half,
  },
  name: {
    ...Type.label,
    color: Colors.text,
  },
  subtitle: {
    ...Type.dataSmall,
    color: Colors.textSecondary,
  },
  chevron: {
    width: 16,
    height: 16,
  },
});
