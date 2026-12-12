import { SatelliteList } from '@/components/satelliteList/satelliteList';
import { FilterButton } from '@/designSystem/components/filterButton';
import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';
import { useSatellitePasses } from '@/hooks/useSatellitePasses';

export default function AuDessusScreen() {
  const { passes, loading, error, now, reload } = useSatellitePasses();

  return (
    <Screen>
      <ScreenHeader title="Au-dessus" subtitle="Stations spatiales" action={<FilterButton />} />
      {loading ? (
        <StatusMessage loading message="Calcul des prochains passages…" />
      ) : error ? (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: reload }} />
      ) : (
        <SatelliteList passes={passes} now={now} />
      )}
    </Screen>
  );
}
