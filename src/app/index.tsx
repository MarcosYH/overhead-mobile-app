import { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import Globe3D from '@/components/Globe3D/Globe3D';
import { globeHost } from '@/components/Globe3D/Globe3D.style';
import { GlobeHeader } from '@/components/GlobeHeader/GlobeHeader';
import { MapControls } from '@/components/MapControls/MapControls';
import { ObjectSheet } from '@/components/ObjectSheet/ObjectSheet';
import { countByCategory } from '@/hooks/useObjectFilters';
import { useGlobeCamera } from '@/hooks/useGlobeCamera';
import { useGlobeSelection } from '@/hooks/useGlobeSelection';
import { useVisibleObjects } from '@/hooks/useVisibleObjects';

export default function GlobePage() {
  const { visible, filters, refreshing, refresh } = useVisibleObjects();
  const { selected, selectedId, motion, select, clearSelection, clearing } =
    useGlobeSelection(visible);
  const { cameraRef, focusUser, zoomIn, zoomOut } = useGlobeCamera();
  useEffect(() => {
    // Expo DOM exposes handle methods only once the web view has registered them.
    cameraRef.current?.selectObject?.(selectedId);
  }, [cameraRef, selectedId]);
  return (
    // Single full-screen child: Android screen container clips its direct children; root carries the top safe area.
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Globe3D
        ref={cameraRef}
        objects={visible}
        onSelect={select}
        dom={globeHost}
      />
      <GlobeHeader
        counts={countByCategory(visible)}
        filters={{
          ...filters,
          toggleCategory: clearing(filters.toggleCategory),
          selectScope: clearing(filters.selectScope),
        }}
        refreshing={refreshing}
        onRefresh={refresh}
      />
      <MapControls onLocate={focusUser} onZoomIn={zoomIn} onZoomOut={zoomOut} />
      {selected && motion && (
        <ObjectSheet tracked={selected} motion={motion} onClose={clearSelection} />
      )}
    </SafeAreaView>
  );
}
