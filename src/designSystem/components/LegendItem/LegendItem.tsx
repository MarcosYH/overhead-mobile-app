import { View } from 'react-native';

import { markerTone, styles } from '@/designSystem/components/LegendItem/LegendItem.style';
import type { ThemeColor } from '@/designSystem/abstracts/colors';
import { Typography } from '@/designSystem/components/Typography/Typography';

type LegendItemProps = {
  label: string;
  count: number;
  tone: ThemeColor;
};

export function LegendItem({ label, count, tone }: LegendItemProps) {
  return (
    <View style={styles.entry}>
      <Typography variant="label" color="textLight">
        {label}{' '}
        <Typography variant="dataLarge" color="textLighter">
          {count}
        </Typography>
      </Typography>
      <View style={[styles.marker, markerTone(tone)]} />
    </View>
  );
}
