import { router } from 'expo-router';
import { FlatList } from 'react-native';

import { styles } from '@/components/satelliteList/satelliteList.style';
import type { SatellitePass } from '@/context/satellitePasses';
import { KindDot } from '@/designSystem/components/KindDot/KindDot';
import { ListRow } from '@/designSystem/components/ListRow/ListRow';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';
import { formatSummary } from '@/utils/satelliteFormat';
import { kindInfo } from '@/utils/satelliteKinds';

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
      ListEmptyComponent={<StatusMessage message="Aucun objet ne correspond à ces filtres." />}
      renderItem={({ item }) => (
        <ListRow
          title={item.satellite.OBJECT_NAME}
          detail={formatSummary(item.prediction, now)}
          leading={<KindDot color={kindInfo(item.kind).color} />}
          onPress={() => router.push({ pathname: '/auDessus/[id]', params: { id: item.satellite.NORAD_CAT_ID } })}
        />
      )}
    />
  );
}
