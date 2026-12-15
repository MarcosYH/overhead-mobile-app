import { useMemo, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import Globe3D, { type GlobeCamera } from '@/components/Globe3D/Globe3D';
import { globeHost } from '@/components/Globe3D/Globe3D.style';
import { GlobeHeader } from '@/components/GlobeHeader/GlobeHeader';
import { MapControls } from '@/components/MapControls/MapControls';
import { ObjectSheet } from '@/components/ObjectSheet/ObjectSheet';
import { countByKind, noradIdOf } from '@/data/trackedObject';
import { filterObjects, useObjectFilters } from '@/hooks/useObjectFilters';
import { useTrackedObjects } from '@/hooks/useTrackedObjects';
import { useUserPosition } from '@/hooks/useUserPosition';
import { OrbitCalculator } from '@/orbit/orbitCalculator';

export default function GlobePage() {
  const { objects } = useTrackedObjects();
  const filters = useObjectFilters();
  const { kinds, scope, observer } = filters;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const visible = useMemo(
    () => filterObjects(objects, { kinds, scope, observer }),
    [objects, kinds, scope, observer],
  );
  const selected = visible.find((tracked) => noradIdOf(tracked) === selectedId);
  const motion = useMemo(
    () => selected && new OrbitCalculator().objectMotion(selected, new Date()),
    [selected],
  );
  const clearing =
    <Value, Result>(action: (value: Value) => Result) =>
    (value: Value) => {
      setSelectedId(null);
      return action(value);
    };
  const globeCamera = useRef<GlobeCamera>(null);
  const findPosition = useUserPosition();
  const focusUser = async () => {
    const coords = await findPosition();
    if (coords) globeCamera.current?.focusOn(coords.latitude, coords.longitude);
  };
  return (
    // Single full-screen child: Android screen container clips its direct children; root carries the top safe area.
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Globe3D
        ref={globeCamera}
        objects={visible}
        selectedId={selected ? selectedId : null}
        onSelect={setSelectedId}
        dom={globeHost}
      />
      <GlobeHeader
        counts={countByKind(visible)}
        filters={{
          ...filters,
          toggleKind: clearing(filters.toggleKind),
          selectScope: clearing(filters.selectScope),
        }}
      />
      <MapControls
        onLocate={focusUser}
        onZoomIn={() => globeCamera.current?.zoomIn()}
        onZoomOut={() => globeCamera.current?.zoomOut()}
      />
      {selected && motion && (
        <ObjectSheet tracked={selected} motion={motion} onClose={() => setSelectedId(null)} />
      )}
    </SafeAreaView>
  );
}
