import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, RefreshControl, View } from 'react-native';

import { LaunchCard } from '@/components/LaunchCard/LaunchCard';
import { styles } from '@/components/LaunchList/LaunchList.style';
import { Colors } from '@/designSystem/abstracts/colors';
import { IconFiles, iconFrame } from '@/designSystem/base/icons';
import { ListRow } from '@/designSystem/components/ListRow/ListRow';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';
import { Typography } from '@/designSystem/components/Typography/Typography';
import type { Launch } from '@/utils/launchParser';
import { formatLaunchDelay } from '@/utils/launchFormat';

type LaunchListProps = {
  launches: Launch[];
  now: number;
  refreshing: boolean;
  onRefresh: () => void;
};

const FEATURED_LABELS = ['Prochain lancement', 'Juste après'];

export function LaunchList({ launches, now, refreshing, onRefresh }: LaunchListProps) {
  const featured = launches.slice(0, FEATURED_LABELS.length);
  const upcoming = launches.slice(FEATURED_LABELS.length);

  return (
    <FlatList
      data={upcoming}
      keyExtractor={({ id }) => id}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accentOrange} />}
      ListHeaderComponent={
        <View style={styles.header}>
          {featured.map((launch, index) => (
            <LaunchCard key={launch.id} launch={launch} now={now} overline={FEATURED_LABELS[index]} />
          ))}
          {upcoming.length > 0 && (
            <Typography variant="overline" weight="bold" color="textLight" style={styles.section}>
              Prochainement
            </Typography>
          )}
        </View>
      }
      ListFooterComponent={
        <Typography variant="dataSmall" color="textLight" style={styles.credit}>
          Données : Launch Library 2 (The Space Devs)
        </Typography>
      }
      ListEmptyComponent={
        featured.length === 0 ? <StatusMessage message="Aucun lancement ne correspond à ces filtres." /> : undefined
      }
      renderItem={({ item }) => (
        <ListRow
          title={item.rocket}
          detail={`${item.provider} · ${item.location}`}
          detailVariant="text"
          leading={
            item.thumbnail ? (
              <Image source={item.thumbnail} contentFit="cover" transition={200} style={styles.thumbnail} />
            ) : (
              <Image source={IconFiles.launch} tintColor={Colors.accentOrange} style={iconFrame('xlarge')} />
            )
          }
          onPress={() => router.push({ pathname: '/lancements/[id]', params: { id: item.id } })}
          trailing={
            <Typography variant="label" weight="bold" color="accentOrange">
              {formatLaunchDelay(item.net, now)}
            </Typography>
          }
        />
      )}
    />
  );
}
