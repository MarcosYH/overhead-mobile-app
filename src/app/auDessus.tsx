import { useState } from 'react';

import { SatelliteList } from '@/components/satelliteList/satelliteList';
import { SatelliteGroupFilter } from '@/components/satelliteList/satelliteGroupFilter';
import { FilterButton } from '@/designSystem/components/filterButton';
import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';
import { useSatellitePasses } from '@/hooks/useSatellitePasses';
import type { SatelliteGroup } from '@/services/celestrak.service';

export default function AuDessusScreen() {
  const [selectedGroups, setSelectedGroups] = useState<SatelliteGroup[]>([
    'STATIONS',
  ]);
  const [draftGroups, setDraftGroups] = useState<SatelliteGroup[]>([
    'STATIONS',
  ]);
  const [filterVisible, setFilterVisible] = useState(false);
  const { passes, loading, error, now, reload } =
    useSatellitePasses(selectedGroups);

  function toggleGroup(group: SatelliteGroup) {
    setDraftGroups((current) =>
      current.includes(group)
        ? current.filter((selected) => selected !== group)
        : [...current, group],
    );
  }

  function openFilters() {
    setDraftGroups(selectedGroups);
    setFilterVisible(true);
  }

  function applyFilters() {
    setSelectedGroups(draftGroups);
    setFilterVisible(false);
  }

  return (
    <Screen>
      <ScreenHeader
        title="Au-dessus"
        subtitle="Passages de satellites"
        action={<FilterButton onPress={openFilters} />}
      />
      {selectedGroups.length === 0 ? (
        <StatusMessage message="Sélectionne au moins un groupe de satellites." />
      ) : loading ? (
        <StatusMessage loading message="Calcul des prochains passages…" />
      ) : error ? (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: reload }} />
      ) : (
        <SatelliteList passes={passes} now={now} />
      )}
      <SatelliteGroupFilter
        visible={filterVisible}
        selectedGroups={draftGroups}
        onToggle={toggleGroup}
        onApply={applyFilters}
        onCancel={() => setFilterVisible(false)}
      />
    </Screen>
  );
}
