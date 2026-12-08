import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AltitudeCut } from '@/components/altitude-cut';
import { FilterChips, type ChipOption } from '@/components/filter-chips';
import { ObjectCard } from '@/components/object-card';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { StatusBanner } from '@/components/status-banner';
import { BottomTabInset, Colors, KindColors, Spacing } from '@/constants/theme';
import { MIN_ELEVATION_DEG, useLiveFeeds, useSky } from '@/context/sky-context';
import { useSkyStatus } from '@/hooks/use-sky-status';
import { AIRCRAFT_RADIUS_KM } from '@/services/opensky';
import type { SkyObject } from '@/types/sky';
import { formatAgo, formatAltitude, formatDuration } from '@/utils/format';

export type ListFilter = 'all' | 'aircraft' | 'satellite' | 'debris' | 'favorites';
const FILTERS: ListFilter[] = ['all', 'aircraft', 'satellite', 'debris', 'favorites'];

type Mode = 'list' | 'cut';
const MODES = [
  { value: 'list', label: 'Liste' },
  { value: 'cut', label: 'Coupe d’altitude' },
] as const;

function isListFilter(value: unknown): value is ListFilter {
  return typeof value === 'string' && (FILTERS as string[]).includes(value);
}

export default function ListScreen() {
  const focused = useIsFocused();
  useLiveFeeds(['aircraft', 'iss'], focused);

  const { objects, issPasses, favorites, isFavorite, findObject, refresh, aircraftStatus, orbitsStatus, location } =
    useSky();
  const status = useSkyStatus();
  const insets = useSafeAreaInsets();

  // The altitude cut can open this tab with a filter (`/list?filter=debris`).
  const params = useLocalSearchParams<{ filter?: string }>();
  const [filter, setFilter] = useState<ListFilter>(isListFilter(params.filter) ? params.filter : 'all');
  const [lastParam, setLastParam] = useState(params.filter);
  if (params.filter !== lastParam) {
    setLastParam(params.filter);
    if (isListFilter(params.filter)) setFilter(params.filter);
  }

  const [mode, setMode] = useState<Mode>('list');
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
    // ISS pinned on top in "Tous", everything else sorted by altitude (lowest first).
    return [...filtered].sort((a, b) => {
      if (filter === 'all' && (a.kind === 'iss') !== (b.kind === 'iss')) return a.kind === 'iss' ? -1 : 1;
      return a.altitudeKm - b.altitudeKm;
    });
  }, [filter, objects, favoriteObjects]);

  const counts = useMemo(() => {
    const c = { all: objects.length, aircraft: 0, satellite: 0, debris: 0 };
    for (const o of objects) if (o.kind !== 'iss') c[o.kind] += 1;
    return c;
  }, [objects]);

  const chips: ChipOption<ListFilter>[] = [
    { value: 'all', label: 'Tous', count: counts.all },
    { value: 'aircraft', label: 'Avions', color: KindColors.aircraft, count: counts.aircraft },
    { value: 'satellite', label: 'Satellites', color: KindColors.satellite, count: counts.satellite },
    { value: 'debris', label: 'Débris', color: KindColors.debris, count: counts.debris },
    { value: 'favorites', label: '★ Favoris', color: Colors.warning, count: favorites.length },
  ];

  const nextPass = issPasses[0];
  const subtitleFor = useCallback(
    (object: SkyObject) => {
      if (object.kind !== 'iss') return undefined;
      if (object.elevationDeg >= MIN_ELEVATION_DEG) return `${formatAltitude(object.altitudeKm)} · au-dessus de toi !`;
      if (nextPass) return `${formatAltitude(object.altitudeKm)} · passe dans ${formatDuration(nextPass.start.getTime() - Date.now())}`;
      return undefined;
    },
    [nextPass],
  );

  const openObject = useCallback((id: string) => router.push({ pathname: '/object/[id]', params: { id } }), []);

  const loading = !location || (orbitsStatus.state === 'loading' && objects.length <= 1);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Au-dessus de moi"
        subtitle={
          aircraftStatus.updatedAt
            ? `Avions à ${AIRCRAFT_RADIUS_KM} km · satellites à plus de ${MIN_ELEVATION_DEG}° · mis à jour ${formatAgo(aircraftStatus.updatedAt)}`
            : `Avions à ${AIRCRAFT_RADIUS_KM} km · satellites à plus de ${MIN_ELEVATION_DEG}° au-dessus de l’horizon`
        }
      />
      <SegmentedControl
        style={styles.modes}
        stretch
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === 'list' && (
        <View style={styles.chips}>
          <FilterChips options={chips} selected={[filter]} onPress={setFilter} />
        </View>
      )}
      {status && (
        <View style={styles.banner}>
          <StatusBanner {...status} />
        </View>
      )}
      {mode === 'cut' ? (
        <ScrollView
          contentContainerStyle={[styles.cut, { paddingBottom: insets.bottom + BottomTabInset + Spacing.four }]}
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
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + BottomTabInset + Spacing.four }]}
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
  modes: {
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.three,
  },
  chips: {
    paddingBottom: Spacing.three,
  },
  cut: {
    paddingTop: Spacing.one,
  },
  banner: {
    paddingBottom: Spacing.three,
  },
  content: {
    paddingTop: Spacing.one,
  },
  separator: {
    height: Spacing.two,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.five,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
