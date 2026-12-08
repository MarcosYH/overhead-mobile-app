import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AltitudeScale, type AltitudeLayer } from '@/components/altitude-scale';
import { Colors, KindColors, Radius, Spacing, UserColor } from '@/constants/theme';
import type { SkyObject } from '@/types/sky';
import { formatNumber } from '@/utils/format';
import { GEO_ALTITUDE_KM } from '@/utils/geo';

export type LayerFilter = 'all' | 'aircraft' | 'satellite' | 'debris';

type LayerDef = Omit<AltitudeLayer, 'count' | 'altitudeKm'> & {
  defaultAltitudeKm: number;
  filter: LayerFilter;
  match: (o: SkyObject) => boolean;
};

const isSatellite = (o: SkyObject) => o.kind === 'satellite';

/** From the highest to the lowest, like looking up from the ground. */
const LAYERS: LayerDef[] = [
  {
    key: 'geo',
    label: 'Géostationnaires',
    hint: 'Télévision, météo : immobiles dans le ciel',
    color: '#BFDBFE',
    defaultAltitudeKm: GEO_ALTITUDE_KM,
    filter: 'satellite',
    match: (o) => isSatellite(o) && o.altitudeKm > 30_000,
  },
  {
    key: 'meo',
    label: 'GPS et orbite moyenne',
    hint: 'Navigation (GPS, Galileo…)',
    color: '#93C5FD',
    defaultAltitudeKm: 20_200,
    filter: 'satellite',
    match: (o) => isSatellite(o) && o.altitudeKm > 2_000 && o.altitudeKm <= 30_000,
  },
  {
    key: 'debris',
    label: 'Débris',
    hint: 'Restes de collisions (COSMOS 2251, IRIDIUM 33)',
    color: KindColors.debris,
    defaultAltitudeKm: 800,
    filter: 'debris',
    match: (o) => o.kind === 'debris',
  },
  {
    key: 'leo',
    label: 'Starlink et orbite basse',
    hint: 'Internet par satellite, observation',
    color: KindColors.satellite,
    defaultAltitudeKm: 550,
    filter: 'satellite',
    match: (o) => isSatellite(o) && o.altitudeKm <= 2_000,
  },
  {
    key: 'iss',
    label: 'ISS',
    hint: 'Seul objet habité de la liste',
    color: KindColors.iss,
    defaultAltitudeKm: 418,
    filter: 'all',
    // The ISS is in this layer only when it is in the sky above the user.
    match: (o) => o.kind === 'iss' && o.elevationDeg > 0,
  },
  {
    key: 'aircraft',
    label: 'Avions',
    hint: 'Vols commerciaux, autour de 11 km',
    color: KindColors.aircraft,
    defaultAltitudeKm: 11,
    filter: 'aircraft',
    match: (o) => o.kind === 'aircraft',
  },
];

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

type Props = {
  objects: SkyObject[];
  /** "Toulon" */
  placeLabel?: string;
  /** Tapping a layer opens the list filtered on that family */
  onSelectLayer: (filter: LayerFilter) => void;
};

/** Altitude cut (F5): every object above the user, layer by layer, from the ground to 36 000 km. */
export function AltitudeCut({ objects, placeLabel, onSelectLayer }: Props) {
  const layers = useMemo(
    () =>
      LAYERS.map((def) => {
        const members = objects.filter(def.match);
        return {
          key: def.key,
          label: def.label,
          hint: def.hint,
          color: def.color,
          filter: def.filter,
          count: members.length,
          altitudeKm: members.length > 0 ? median(members.map((m) => m.altitudeKm)) : def.defaultAltitudeKm,
        };
      }),
    [objects],
  );
  const total = layers.reduce((sum, layer) => sum + layer.count, 0);

  return (
    <View style={styles.container}>
      <Text style={styles.summary}>
        <Text style={styles.summaryNumber}>{formatNumber(total)}</Text> objets au-dessus de {placeLabel ?? 'toi'} en
        ce moment
      </Text>

      <AltitudeScale
        layers={layers}
        onPressLayer={(layer: AltitudeLayer) => onSelectLayer(layers.find((l) => l.key === layer.key)?.filter ?? 'all')}
      />

      <View style={styles.ground}>
        <View style={styles.groundMarker} />
        <Text style={styles.groundText}>Toi, au sol</Text>
        <Text style={styles.scaleNote}>échelle non linéaire</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.four,
  },
  summary: {
    color: Colors.textSecondary,
    fontSize: 15,
    paddingHorizontal: Spacing.four,
  },
  summaryNumber: {
    color: Colors.text,
    fontWeight: '800',
    fontSize: 18,
  },
  ground: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    borderTopWidth: 3,
    borderTopColor: Colors.border,
  },
  groundMarker: {
    width: 16,
    height: 16,
    borderRadius: Radius.small / 2,
    backgroundColor: UserColor,
  },
  groundText: {
    flex: 1,
    color: UserColor,
    fontSize: 15,
    fontWeight: '700',
  },
  scaleNote: {
    color: Colors.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
});
