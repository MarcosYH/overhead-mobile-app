import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LaunchCard, LaunchRow } from '@/components';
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
import { useNow } from '@/hooks';
import { type Launch, loadLaunches } from '@/services';
import { formatAgo } from '@/utils';

type Period = 'week' | 'month' | 'all';
const PERIODS: ChipOption<Period>[] = [
  { value: 'week', label: '7 jours' },
  { value: 'month', label: '30 jours' },
  { value: 'all', label: 'Tout' },
];
const PERIOD_MS: Record<Period, number> = { week: 7 * 86_400_000, month: 30 * 86_400_000, all: Infinity };
const FEATURED = 2;

export default function LaunchesScreen() {
  const focused = useIsFocused();
  const now = useNow(30_000, focused);

  const [launches, setLaunches] = useState<Launch[]>([]);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [provider, setProvider] = useState<string>('all');
  const [period, setPeriod] = useState<Period>('all');

  const load = useCallback(async (force: boolean) => {
    try {
      const result = await loadLaunches(force);
      setLaunches(result.launches);
      setFetchedAt(result.fetchedAt);
      setStale(result.stale);
      setError(null);
    } catch {
      setError('Impossible de charger les lancements (Launch Library 2).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!focused) return;
    const timer = setTimeout(() => void load(false), 0);
    return () => clearTimeout(timer);
  }, [focused, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  };

  const providers = useMemo<ChipOption<string>[]>(() => {
    const counts = new Map<string, number>();
    for (const l of launches) counts.set(l.provider, (counts.get(l.provider) ?? 0) + 1);
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    return [
      { value: 'all', label: 'Toutes', count: launches.length },
      ...top.map(([name, count]) => ({ value: name, label: name, count })),
    ];
  }, [launches]);

  const filtered = useMemo(
    () =>
      launches
        .filter((l) => l.net > now - 3_600_000)
        .filter((l) => provider === 'all' || l.provider === provider)
        .filter((l) => l.net - now <= PERIOD_MS[period])
        .sort((a, b) => a.net - b.net),
    [launches, provider, period, now],
  );

  const activeFilters =
    [provider !== 'all' ? provider : null, period !== 'all' ? PERIODS.find((p) => p.value === period)?.label : null]
      .filter(Boolean)
      .join(' · ') || 'Toutes les agences';

  const featured = filtered.slice(0, FEATURED);
  const upcoming = filtered.slice(FEATURED);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Lancements"
        subtitle={activeFilters}
        right={<FiltersButton onPress={() => setFiltersOpen(true)} />}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}>
        {error && <StatusBanner tone="error" icon="wifiOff" message={error} />}
        {stale && fetchedAt && (
          <StatusBanner
            tone="warning"
            icon="wifiOff"
            message={`Liste mise à jour ${formatAgo(fetchedAt, now)} (Launch Library 2 indisponible).`}
          />
        )}
        {loading ? (
          <ActivityIndicator color={Colors.accent} style={styles.loader} />
        ) : filtered.length === 0 && !error ? (
          <Text style={styles.empty}>Aucun lancement prévu avec ces filtres.</Text>
        ) : null}

        {featured.map((launch) => (
          <LaunchCard key={launch.id} launch={launch} now={now} />
        ))}

        {upcoming.length > 0 && <Text style={styles.overline}>Prochainement</Text>}
        {upcoming.map((launch) => (
          <LaunchRow key={launch.id} launch={launch} now={now} />
        ))}

        {fetchedAt && <Text style={styles.credit}>Données : Launch Library 2 (The Space Devs)</Text>}
      </ScrollView>

      <FilterSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <FilterSection title="Agence">
          <FilterChips options={providers} selected={[provider]} onPress={setProvider} />
        </FilterSection>
        <FilterSection title="Période">
          <FilterChips options={PERIODS} selected={[period]} onPress={setPeriod} />
        </FilterSection>
      </FilterSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: 10,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.seven,
  },
  loader: {
    marginTop: Spacing.seven,
  },
  empty: {
    ...Type.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.seven,
  },
  overline: {
    ...Type.overline,
    color: Colors.textSecondary,
    marginTop: Spacing.one,
  },
  credit: {
    ...Type.dataSmall,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.four,
  },
});
