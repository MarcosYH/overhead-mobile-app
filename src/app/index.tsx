import { SafeAreaView } from 'react-native-safe-area-context';

import { GlobeHeader } from '@/components/GlobeHeader/GlobeHeader';
import { GlobeView } from '@/components/GlobeView/GlobeView';
import { MapControls } from '@/components/MapControls/MapControls';
import { useObjectFilters } from '@/hooks/useObjectFilters';
import { useTrackedObjects } from '@/hooks/useTrackedObjects';

export default function GlobePage() {
  const { counts } = useTrackedObjects();
  const filters = useObjectFilters();
  return (
    // Single full-screen child: Android screen container clips its direct children; root carries the top safe area.
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <GlobeView />
      <GlobeHeader counts={counts} filters={filters} />
      <MapControls onLocate={() => {}} onZoomIn={() => {}} onZoomOut={() => {}} />
    </SafeAreaView>
  );
}
