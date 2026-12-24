import { memo, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import Globe3D from '@/components/Globe3D/Globe3D';
import { globeHost } from '@/components/Globe3D/Globe3D.style';
import { GlobeHeader } from '@/components/GlobeHeader/GlobeHeader';
import { MapControls } from '@/components/MapControls/MapControls';
import { ObjectSheet } from '@/components/ObjectSheet/ObjectSheet';
import { StatusMessage } from '@/designSystem/components/StatusMessage/StatusMessage';
import { useGlobeCamera } from '@/hooks/useGlobeCamera';
import { useGlobeObjects } from '@/hooks/useGlobeObjects';
import { useGlobeSelection } from '@/hooks/useGlobeSelection';
import { useObjectFilters } from '@/hooks/useObjectFilters';
import type { CategoryCounts } from '@/utils/trackedObjects';

const StableGlobe = memo(Globe3D);

export default function GlobePage() {
  const { objects, error, refreshing, refresh } = useGlobeObjects();
  const filters = useObjectFilters();
  const { selected, selectedId, motion, select, clearSelection } = useGlobeSelection(objects);
  const { cameraRef, cameraLinks, linkCamera, focusUser, zoomIn, zoomOut } = useGlobeCamera();
  const [counts, setCounts] = useState<CategoryCounts>({ plane: 0, satellite: 0, debris: 0 });
  useEffect(() => {
    cameraRef.current?.applyFilters?.(filters.criteria);
  }, [cameraRef, filters.criteria, cameraLinks]);
  useEffect(() => {
    cameraRef.current?.selectObject?.(selectedId);
  }, [cameraRef, selectedId, cameraLinks]);
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <StableGlobe
        ref={cameraRef}
        objects={objects}
        onSelect={select}
        onCounts={setCounts}
        onReady={linkCamera}
        dom={globeHost}
      />
      <GlobeHeader counts={counts} filters={filters} refreshing={refreshing} onRefresh={refresh} />
      <MapControls onLocate={focusUser} onZoomIn={zoomIn} onZoomOut={zoomOut} />
      {objects.length === 0 && error !== null && (
        <StatusMessage message={error} action={{ label: 'Réessayer', onPress: refresh }} />
      )}
      {selected && motion && (
        <ObjectSheet tracked={selected} motion={motion} onClose={clearSelection} />
      )}
    </SafeAreaView>
  );
}
