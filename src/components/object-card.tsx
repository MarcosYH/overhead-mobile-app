import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { SkyObject } from '@/types/sky';
import { formatAltitude, formatDistance } from '@/utils/format';
import { cardinalShort } from '@/utils/geo';

import { Icon } from './icon';
import { KindBadge } from './kind-badge';

type Props = {
  object: SkyObject;
  /** Overrides the default second line (e.g. "passe dans 12 min" for the ISS) */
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

/** One row of the "Au-dessus de moi" list. */
export const ObjectCard = memo(function ObjectCard({ object, subtitle, favorite, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${object.name}, ${subtitle ?? describeObject(object)}`}
      onPress={() => onPress(object.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <KindBadge kind={object.kind} />
      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {object.name}
          </Text>
          {favorite && <Icon name="starFill" size={13} color={Colors.warning} />}
        </View>
        <Text
          style={[styles.subtitle, object.kind === 'iss' && styles.subtitleIss]}
          numberOfLines={1}>
          {subtitle ?? describeObject(object)}
        </Text>
      </View>
      <Icon name="chevron" size={14} color={Colors.textMuted} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    marginHorizontal: Spacing.four,
    borderRadius: Radius.medium,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  name: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    flexShrink: 1,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  subtitleIss: {
    color: Colors.text,
  },
});
