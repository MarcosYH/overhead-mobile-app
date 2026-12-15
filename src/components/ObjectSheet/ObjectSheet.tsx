import { use } from 'react';
import { View } from 'react-native';

import { sheetGradient, styles } from '@/components/ObjectSheet/ObjectSheet.style';
import { TabBarHeight } from '@/components/TabBar/TabBar';
import { KindTones, type TrackedObject } from '@/data/trackedObject';
import { Spacing } from '@/designSystem/abstracts/layout';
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

export function ObjectSheet({ tracked, motion, onClose }: ObjectSheetProps) {
  const tabBarHeight = use(TabBarHeight);
  return (
    <View style={[styles.sheet, sheetGradient(KindTones[tracked.kind]), { bottom: tabBarHeight }]}>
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
    { label: 'Altitude', value: `${groupDigits(motion.altitude)} km` },
    { label: 'Vitesse', value: `${groupDigits(motion.speed)} km/h` },
    { label: 'Inclinaison', value: `${Number(record.INCLINATION).toFixed(1)}°` },
    { label: 'Lancement', value: record.OBJECT_ID.slice(0, 4) },
  ];
}

function groupDigits(value: number) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
