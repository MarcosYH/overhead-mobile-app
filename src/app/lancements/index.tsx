import { useState } from 'react';
import { LaunchFilters } from '@/components/LaunchFilters/LaunchFilters';
import { LaunchList } from '@/components/LaunchList/LaunchList';
import { FilterButton } from '@/designSystem/components/FilterButton/FilterButton';
import { Screen } from '@/designSystem/components/Screen/Screen';
import { ScreenHeader } from '@/designSystem/components/ScreenHeader/ScreenHeader';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';
import { useClock } from '@/hooks/useClock';
import { useUpcomingLaunches } from '@/hooks/useUpcomingLaunches';
import { DEFAULT_LAUNCH_FILTERS, describeLaunchFilters, filterLaunches } from '@/utils/launchFilters';

export default function LancementsScreen() {
  const { launches, loading, refreshing, error, reload, refresh } = useUpcomingLaunches();
  const now = useClock(30_000);
  const [filters, setFilters] = useState(DEFAULT_LAUNCH_FILTERS);
  const [filtersVisible, setFiltersVisible] = useState(false);

  return (
    <Screen>
      <ScreenHeader
        title="Lancements"
        subtitle={describeLaunchFilters(filters)}
        action={<FilterButton onPress={() => setFiltersVisible(true)} />}
      />
      {loading ? (
        <StatusMessage loading message="Chargement des lancements…" />
      ) : error ? (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: reload }} />
      ) : (
        <LaunchList
          launches={filterLaunches(launches, filters, now)}
          now={now}
          refreshing={refreshing}
          onRefresh={refresh}
        />
      )}
      <LaunchFilters
        visible={filtersVisible}
        launches={launches}
        filters={filters}
        onChange={setFilters}
        onClose={() => setFiltersVisible(false)}
      />
    </Screen>
  );
}
