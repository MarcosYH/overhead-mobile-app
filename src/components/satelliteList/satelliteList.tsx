import { FlatList } from 'react-native';

import { styles } from '@/components/satelliteList/satelliteList.style';
import { KindDot } from '@/designSystem/components/kindDot';
import { ListRow } from '@/designSystem/components/listRow';
import type { SatellitePass } from '@/hooks/useSatellitePasses';
import { formatSummary } from '@/utils/satelliteFormat';

type SatelliteListProps = {
  passes: SatellitePass[];
  now: number;
};

export function SatelliteList({ passes, now }: SatelliteListProps) {
  return (
    <FlatList
      data={passes}
      keyExtractor={({ satellite }) => String(satellite.NORAD_CAT_ID)}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <ListRow
          title={item.satellite.OBJECT_NAME}
          detail={formatSummary(item.prediction, now)}
          leading={<KindDot color="kindStation" />}
        />
      )}
    />
  );
}
