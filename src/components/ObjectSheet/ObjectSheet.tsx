import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sheetGradient, styles } from '@/components/ObjectSheet/ObjectSheet.style';
import { KindTones, type TrackedObject } from '@/data/trackedObject';
import { Spacing, TabBarSize } from '@/designSystem/abstracts/layout';
import { IconButton } from '@/designSystem/components/IconButton/IconButton';
import { Typography } from '@/designSystem/components/Typography/Typography';
import type { ObjectMotion } from '@/orbit/orbitCalculator';

type ObjectSheetProps = {
  tracked: TrackedObject;
  motion: ObjectMotion;
  onClose: () => void;
};

type DetailRow = {
  label: string;
  value: string;
};

const WholeNumber = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const OneDecimal = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function ObjectSheet({ tracked, motion, onClose }: ObjectSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sheet, sheetGradient(KindTones[tracked.kind]), { bottom: TabBarSize + insets.bottom }]}>
      <View style={styles.line}>
        <Typography variant="cardTitle" color="titleWhite" style={styles.fill}>
          {tracked.record.OBJECT_NAME}
        </Typography>
        <IconButton
          icon="close"
          label="Fermer"
          size="small"
          hitSlop={Spacing.medium}
          onPress={onClose}
        />
      </View>
      {detailRows(tracked, motion).map((detail) => (
        <View key={detail.label} style={styles.line}>
          <Typography variant="caption" color="textLighter" style={styles.fill}>
            {detail.label}
          </Typography>
          <Typography variant="data" color="titleWhite" style={styles.value}>
            {detail.value}
          </Typography>
        </View>
      ))}
    </View>
  );
}

function detailRows({ record }: TrackedObject, motion: ObjectMotion): DetailRow[] {
  return [
    { label: 'N° catalogue', value: String(record.NORAD_CAT_ID) },
    { label: 'Altitude', value: `${WholeNumber.format(motion.altitude)} km` },
    { label: 'Vitesse', value: `${WholeNumber.format(motion.speed)} km/h` },
    { label: 'Inclinaison', value: `${OneDecimal.format(Number(record.INCLINATION))}°` },
    { label: 'Lancement', value: record.OBJECT_ID.slice(0, 4) },
  ];
}
