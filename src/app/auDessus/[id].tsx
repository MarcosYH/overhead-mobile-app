import { router, useLocalSearchParams } from 'expo-router';

import { SatelliteDetail } from '@/components/SatelliteDetail/SatelliteDetail';
import { useSatellitePasses } from '@/context/satellitePasses';
import { Screen } from '@/designSystem/components/Screen/Screen';
import { ScreenHeader } from '@/designSystem/components/ScreenHeader/ScreenHeader';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';

export default function SatelliteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { passes, observer, loading } = useSatellitePasses();
  const pass = passes.find(({ satellite }) => String(satellite.NORAD_CAT_ID) === id);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/auDessus'));

  return (
    <Screen>
      <ScreenHeader title={pass?.satellite.OBJECT_NAME ?? 'Objet'} onBack={goBack} />
      {pass && observer ? (
        <SatelliteDetail pass={pass} observer={observer} />
      ) : (
        <StatusMessage loading={loading} message={loading ? 'Chargement…' : 'Objet introuvable.'} />
      )}
    </Screen>
  );
}
