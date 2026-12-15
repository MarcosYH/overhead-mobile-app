import { View } from 'react-native';

import { LegendItem } from '@/designSystem/components/LegendItem/LegendItem';
import { styles } from '@/components/ObjectLegend/ObjectLegend.style';
import { KindTones } from '@/data/trackedObject';
import type { KindCounts } from '@/hooks/useTrackedObjects';

type ObjectLegendProps = {
  counts: KindCounts;
};

export function ObjectLegend({ counts }: ObjectLegendProps) {
  return (
    <View style={styles.legend}>
      <LegendItem label="Avions" count={counts.plane} tone={KindTones.plane} />
      <LegendItem label="Satellites" count={counts.satellite} tone={KindTones.satellite} />
      <LegendItem label="Débris" count={counts.debris} tone={KindTones.debris} />
    </View>
  );
}
