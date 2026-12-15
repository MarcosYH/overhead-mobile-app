import { useState } from 'react';

import { SatelliteFilters } from '@/components/satelliteFilters/satelliteFilters';
import { SatelliteList } from '@/components/satelliteList/satelliteList';
import { useSatellitePasses } from '@/context/satellitePasses';
import { FilterButton } from '@/designSystem/components/FilterButton/FilterButton';
import { Screen } from '@/designSystem/components/Screen/Screen';
import { ScreenHeader } from '@/designSystem/components/ScreenHeader/ScreenHeader';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';
import { DEFAULT_FILTERS, describeFilters, filterPasses } from '@/utils/satelliteFilters';

export default function AuDessusScreen() {
  const { passes, loading, error, now, reload } = useSatellitePasses();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const visiblePasses = filterPasses(passes, filters, now);

  return (
    <Screen>
      <ScreenHeader
        title="Au-dessus"
        subtitle={describeFilters(filters, visiblePasses.length)}
        action={<FilterButton onPress={() => setFiltersVisible(true)} />}
      />
      {loading ? (
        <StatusMessage loading message="Calcul des prochains passages…" />
      ) : error ? (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: reload }} />
      ) : (
        <SatelliteList passes={visiblePasses} now={now} />
      )}
      <SatelliteFilters
        visible={filtersVisible}
        passes={passes}
        filters={filters}
        now={now}
        onChange={setFilters}
        onClose={() => setFiltersVisible(false)}
      />
    </Screen>
  );
}
