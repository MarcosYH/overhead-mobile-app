import { useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import Globe3D, { type GlobeCamera } from '@/components/Globe3D/Globe3D';
import { globeHost } from '@/components/Globe3D/Globe3D.style';
import { GlobeHeader } from '@/components/GlobeHeader/GlobeHeader';
import { MapControls } from '@/components/MapControls/MapControls';
import { useObjectFilters } from '@/hooks/useObjectFilters';
import { useTrackedObjects } from '@/hooks/useTrackedObjects';
import { useUserPosition } from '@/hooks/useUserPosition';

export default function GlobePage() {
  const { objects, counts } = useTrackedObjects();
  const filters = useObjectFilters();
  const globeCamera = useRef<GlobeCamera>(null);
  const findPosition = useUserPosition();
  const focusUser = async () => {
    const coords = await findPosition();
    if (coords) globeCamera.current?.focusOn(coords.latitude, coords.longitude);
  };
  return (
    // Single full-screen child: Android screen container clips its direct children; root carries the top safe area.
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Globe3D ref={globeCamera} objects={objects} dom={globeHost} />
      <GlobeHeader counts={counts} filters={filters} />
      <MapControls
        onLocate={focusUser}
        onZoomIn={() => globeCamera.current?.zoomIn()}
        onZoomOut={() => globeCamera.current?.zoomOut()}
      />
    </SafeAreaView>
  );
}
