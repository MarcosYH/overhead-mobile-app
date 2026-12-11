import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Satellite } from '@/services/celestrak';
import type { SatellitePrediction } from '@/utils/satellite-predictions';

type SatelliteCardProps = {
  satellite: Satellite;
  prediction: SatellitePrediction;
  now: number;
};

export default function SatelliteCard({
  satellite,
  prediction,
  now,
}: SatelliteCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Informations de ${satellite.OBJECT_NAME}`}
      accessibilityState={{ expanded }}
      onPress={() => setExpanded((current) => !current)}
      style={({ pressed }) => [
        styles.card,
        expanded && styles.cardExpanded,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.summary}>
        <View style={styles.marker} />
        <View style={styles.summaryText}>
          <Text style={styles.name}>{satellite.OBJECT_NAME}</Text>
          <Text style={styles.subtitle}>
            {getSummary(prediction, now)}
          </Text>
        </View>
        <Text style={styles.chevron}>{expanded ? '⌄' : '›'}</Text>
      </View>

      {expanded && (
        <View style={styles.expandedDetails}>
          <Detail
            label="Altitude actuelle"
            value={formatAltitude(prediction.altitudeKm, '—')}
          />
          <Detail
            label="Prochain passage au-dessus de 10°"
            value={formatNextPass(prediction, now)}
          />
          {Object.entries(satellite).map(([field, value]) => (
            <Detail
              key={field}
              label={getFieldLabel(field)}
              value={formatValue(value)}
            />
          ))}
        </View>
      )}
    </Pressable>
  );
}

function getSummary(prediction: SatellitePrediction, now: number) {
  return prediction.error
    ? 'calcul indisponible'
    : `${formatAltitude(prediction.altitudeKm)} · ${formatNextPass(prediction, now)}`;
}

function formatNextPass(prediction: SatellitePrediction, now: number) {
  if (prediction.error) {
    return 'calcul indisponible';
  }
  if (prediction.nextPassAt === null) return 'aucun passage dans 24 h';

  const totalMinutes = Math.max(
    0,
    Math.ceil((prediction.nextPassAt - now) / 60_000),
  );
  if (!totalMinutes) return 'passage imminent';

  const hours = Math.floor(totalMinutes / 60);
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `passe dans ${hours} h ${minutes}`;
}

function formatAltitude(altitudeKm: number | null, emptyValue = '— km') {
  return altitudeKm === null ? emptyValue : `${Math.round(altitudeKm)} km`;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailValue}>{value}</Text>
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
  );
}

const FIELD_LABELS: Record<string, string> = {
  OBJECT_NAME: 'Nom',
  OBJECT_ID: 'Identifiant international',
  EPOCH: 'Époque des éléments',
  MEAN_MOTION: 'Orbites moyennes par jour',
  ECCENTRICITY: 'Excentricité',
  INCLINATION: 'Inclinaison',
  RA_OF_ASC_NODE: 'Ascension droite du nœud ascendant',
  ARG_OF_PERICENTER: 'Argument du périgée',
  MEAN_ANOMALY: 'Anomalie moyenne',
  EPHEMERIS_TYPE: 'Type d’éphéméride',
  CLASSIFICATION_TYPE: 'Classification',
  NORAD_CAT_ID: 'Numéro NORAD',
  ELEMENT_SET_NO: 'Numéro du jeu d’éléments',
  REV_AT_EPOCH: 'Révolutions à l’époque',
  BSTAR: 'Coefficient BSTAR',
  MEAN_MOTION_DOT: 'Variation de mouvement moyenne',
  MEAN_MOTION_DDOT: 'Seconde variation de mouvement moyenne',
};

function getFieldLabel(field: string) {
  return (
    FIELD_LABELS[field] ??
    field
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (letter) => letter.toUpperCase())
  );
}

function formatValue(value: unknown) {
  if (value == null) return '—';
  return typeof value === 'object' ? JSON.stringify(value) ?? '—' : String(value);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#171e34',
    borderColor: 'transparent',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  cardExpanded: {
    borderColor: '#33415f',
  },
  pressed: {
    opacity: 0.8,
  },
  summary: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  marker: {
    borderColor: '#FF9F1A',
    borderRadius: 11,
    borderWidth: 2,
    height: 22,
    width: 22,
  },
  summaryText: {
    flex: 1,
  },
  name: {
    color: '#E8EAF0',
    fontSize: 13,
    fontWeight: '700',
  },
  subtitle: {
    color: '#B9C1D2',
    fontFamily: 'monospace',
    fontSize: 11,
    marginTop: 3,
  },
  chevron: {
    color: '#D5D9E2',
    fontSize: 25,
    lineHeight: 28,
    paddingHorizontal: 3,
  },
  detail: {
    paddingVertical: 6,
    width: '50%',
  },
  detailValue: {
    color: '#edeff4',
    fontSize: 14,
    fontWeight: '600',
  },
  detailLabel: {
    color: '#bdc4d1',
    fontSize: 11,
    marginTop: 3,
  },
  expandedDetails: {
    borderTopColor: '#33415f',
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    paddingTop: 6,
  },
});
