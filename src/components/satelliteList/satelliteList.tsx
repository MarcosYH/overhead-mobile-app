import { FlatList } from 'react-native';

import SatelliteCard from '@/components/SateliteCard';
import { styles } from '@/components/satelliteList/satelliteList.style';
import type { SatellitePass } from '@/hooks/useSatellitePasses';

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
        <SatelliteCard
          satellite={item.satellite}
          prediction={item.prediction}
          now={now}
        />
      )}
    />
  );
}
