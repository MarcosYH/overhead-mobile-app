import { useState } from 'react';

import { SatelliteFilters } from '@/components/satelliteFilters/satelliteFilters';
import { SatelliteList } from '@/components/satelliteList/satelliteList';
import { useSatellitePasses } from '@/context/satellitePasses';
import { FilterButton } from '@/designSystem/components/filterButton';
import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';
import { countByKind, DEFAULT_FILTERS, describeFilters, filterPasses } from '@/utils/satelliteFilters';

export default function AuDessusScreen() {
  const { passes, loading, error, now, reload } = useSatellitePasses();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filtersVisible, setFiltersVisible] = useState(false);

  return (
    <Screen>
      <ScreenHeader
        title="Au-dessus"
        subtitle={describeFilters(filters)}
        action={<FilterButton onPress={() => setFiltersVisible(true)} />}
      />
      {loading ? (
        <StatusMessage loading message="Calcul des prochains passages…" />
      ) : error ? (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: reload }} />
      ) : (
        <SatelliteList passes={filterPasses(passes, filters, now)} now={now} />
      )}
      <SatelliteFilters
        visible={filtersVisible}
        filters={filters}
        counts={countByKind(passes, filters.zone, now)}
        onChange={setFilters}
        onClose={() => setFiltersVisible(false)}
      />
    </Screen>
  );
}
