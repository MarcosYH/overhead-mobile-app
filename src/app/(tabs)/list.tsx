import { router, useIsFocused } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AltitudeCut, ObjectCard } from '@/components';
import { MIN_ELEVATION_DEG, useLiveFeeds, useSky } from '@/context';
import {
  type ChipOption,
  Colors,
  FilterChips,
  FiltersButton,
  FilterSection,
  FilterSheet,
  ScreenHeader,
  Spacing,
  StatusBanner,
  Type,
} from '@/design-system';
import { useSkyStatus } from '@/hooks';
import type { SkyObject } from '@/types';
import { countByKind, formatAltitude, formatDuration, kindChips, KindPlurals } from '@/utils';

export type ListFilter = 'all' | 'aircraft' | 'satellite' | 'debris' | 'favorites';
type Mode = 'list' | 'cut';

const FILTER_LABELS: Record<ListFilter, string> = {
  all: 'Tous les objets',
  ...KindPlurals,
  favorites: 'Favoris',
};
const MODES: ChipOption<Mode>[] = [
  { value: 'list', label: 'Liste' },
  { value: 'cut', label: 'Coupe d’altitude' },
];

export default function ListScreen() {
  const focused = useIsFocused();
  useLiveFeeds(['aircraft', 'iss'], focused);

  const { objects, issPasses, favorites, isFavorite, findObject, refresh, orbitsStatus, location } = useSky();
  const status = useSkyStatus();

  const [filter, setFilter] = useState<ListFilter>('all');
  const [mode, setMode] = useState<Mode>('list');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  // Favourites that are not overhead right now (satellites below the horizon) are computed on demand.
  const favoriteObjects = useMemo(
    () => (filter === 'favorites' ? favorites.map(findObject).filter((o): o is SkyObject => !!o) : []),
    [filter, favorites, findObject],
  );

  const data = useMemo(() => {
    const source = filter === 'favorites' ? favoriteObjects : objects;
    const filtered = filter === 'all' || filter === 'favorites' ? source : source.filter((o) => o.kind === filter);
    return [...filtered].sort((a, b) => {
      if (filter === 'all' && (a.kind === 'iss') !== (b.kind === 'iss')) return a.kind === 'iss' ? -1 : 1;
      return a.altitudeKm - b.altitudeKm;
    });
  }, [filter, objects, favoriteObjects]);

  const counts = useMemo(() => countByKind(objects), [objects]);

  const chips: ChipOption<ListFilter>[] = [
    { value: 'all', label: 'Tous', count: objects.length },
    ...kindChips(counts),
    { value: 'favorites', label: '★ Favoris', count: favorites.length },
  ];

  const nextPass = issPasses[0];
  const subtitleFor = useCallback(
    (object: SkyObject) => {
      if (object.kind !== 'iss') return undefined;
      if (object.elevationDeg >= MIN_ELEVATION_DEG) return `${formatAltitude(object.altitudeKm)} · au-dessus de toi !`;
      if (nextPass) {
        return `${formatAltitude(object.altitudeKm)} · passe dans ${formatDuration(nextPass.start.getTime() - Date.now())}`;
      }
      return undefined;
    },
    [nextPass],
  );

  const openObject = useCallback((id: string) => router.push({ pathname: '/object/[id]', params: { id } }), []);
  const loading = !location || (orbitsStatus.state === 'loading' && objects.length <= 1);
  const activeFilters = mode === 'cut' ? 'Coupe d’altitude' : `${FILTER_LABELS[filter]} · ${data.length}`;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Au-dessus"
        subtitle={activeFilters}
        right={<FiltersButton onPress={() => setFiltersOpen(true)} />}
      />
      {status && (
        <View style={styles.banner}>
          <StatusBanner {...status} />
        </View>
      )}

      {mode === 'cut' ? (
        <ScrollView
          contentContainerStyle={styles.cut}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}>
          <AltitudeCut
            objects={objects}
            placeLabel={location?.label}
            onSelectLayer={(layerFilter) => {
              setFilter(layerFilter);
              setMode('list');
            }}
          />
        </ScrollView>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ObjectCard object={item} subtitle={subtitleFor(item)} favorite={isFavorite(item.id)} onPress={openObject} />
          )}
          ItemSeparatorComponent={Separator}
          contentContainerStyle={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
          initialNumToRender={12}
          windowSize={7}
          ListEmptyComponent={
            loading ? (
              <View style={styles.empty}>
                <ActivityIndicator color={Colors.accent} />
                <Text style={styles.emptyText}>Calcul de ce qui passe au-dessus de toi…</Text>
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>Rien ici pour le moment</Text>
                <Text style={styles.emptyText}>
                  {filter === 'favorites'
                    ? 'Ajoute des favoris avec l’étoile de la fiche détail.'
                    : 'Tire vers le bas pour rafraîchir.'}
                </Text>
              </View>
            )
          }
        />
      )}

      <FilterSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <FilterSection title="Objets">
          <FilterChips
            options={chips}
            selected={[filter]}
            onPress={(value) => {
              setFilter(value);
              setMode('list');
            }}
          />
        </FilterSection>
        <FilterSection title="Affichage">
          <FilterChips options={MODES} selected={[mode]} onPress={setMode} />
        </FilterSection>
      </FilterSheet>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  banner: {
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.two,
  },
  cut: {
    paddingTop: Spacing.two,
    paddingBottom: Spacing.seven,
  },
  content: {
    paddingTop: 10,
    paddingBottom: Spacing.seven,
  },
  separator: {
    height: 10,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.seven,
    paddingHorizontal: Spacing.five,
  },
  emptyTitle: {
    ...Type.cardTitle,
    color: Colors.text,
  },
  emptyText: {
    ...Type.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
