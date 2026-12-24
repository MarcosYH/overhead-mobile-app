import { View } from 'react-native';

import { markerTone, styles } from '@/components/KindCounter/KindCounter.style';
import { Typography } from '@/designSystem/components/Typography/Typography';
import { KindTones, type TrackedObjectKind } from '@/services/globeObjects.service';
import type { KindCounts, KindSelection } from '@/hooks/useObjectFilters';

type KindCounterProps = {
  counts: KindCounts;
  kinds: KindSelection;
};

type KindRowProps = {
  kind: TrackedObjectKind;
  count: number;
};

const KindLabels: Record<TrackedObjectKind, string> = {
  plane: 'Avions',
  satellite: 'Satellites',
  debris: 'Débris',
};

export function KindCounter({ counts, kinds }: KindCounterProps) {
  const shownKinds = (Object.keys(KindLabels) as TrackedObjectKind[]).filter((kind) => kinds[kind]);
  return (
    <View style={styles.counter}>
      {shownKinds.map((kind) => (
        <KindRow key={kind} kind={kind} count={counts[kind]} />
      ))}
    </View>
  );
}

function KindRow({ kind, count }: KindRowProps) {
  return (
    <View style={styles.entry}>
      <Typography variant="label" color="textLight">
        {KindLabels[kind]}{' '}
        <Typography variant="dataLarge" color="textLighter">
          {count}
        </Typography>
      </Typography>
      <View style={[styles.marker, markerTone(KindTones[kind])]} />
    </View>
  );
}
