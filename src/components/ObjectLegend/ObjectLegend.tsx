import { View } from 'react-native';

import { LegendItem } from '@/designSystem/components/LegendItem/LegendItem';
import { styles } from '@/components/ObjectLegend/ObjectLegend.style';
import { KindTones } from '@/services/globeObjects.service';
import type { KindCounts, KindSelection } from '@/hooks/useObjectFilters';

type ObjectLegendProps = {
  counts: KindCounts;
  kinds: KindSelection;
};

export function ObjectLegend({ counts, kinds }: ObjectLegendProps) {
  return (
    <View style={styles.legend}>
      {kinds.plane && <LegendItem label="Avions" count={counts.plane} tone={KindTones.plane} />}
      {kinds.satellite && (
        <LegendItem label="Satellites" count={counts.satellite} tone={KindTones.satellite} />
      )}
      {kinds.debris && <LegendItem label="Débris" count={counts.debris} tone={KindTones.debris} />}
    </View>
  );
}
