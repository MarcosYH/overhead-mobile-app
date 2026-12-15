import { router, useLocalSearchParams } from 'expo-router';

import { LaunchDetail } from '@/components/launchDetail/launchDetail';
import { Screen } from '@/designSystem/components/screen';
import { ScreenHeader } from '@/designSystem/components/screenHeader';
import { StatusMessage } from '@/designSystem/components/statusMessage';
import { useUpcomingLaunches } from '@/hooks/useUpcomingLaunches';

export default function LaunchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { launches, loading } = useUpcomingLaunches();
  const launch = launches.find((item) => item.id === id);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/lancements'));

  return (
    <Screen>
      <ScreenHeader title={launch?.rocket ?? 'Lancement'} onBack={goBack} />
      {launch ? (
        <LaunchDetail launch={launch} />
      ) : (
        <StatusMessage loading={loading} message={loading ? 'Chargement…' : 'Lancement introuvable.'} />
      )}
    </Screen>
  );
}
