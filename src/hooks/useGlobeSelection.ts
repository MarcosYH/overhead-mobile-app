import { useMemo, useState } from 'react';

import { OrbitCalculator } from '@/utils/orbitCalculator';
import { noradIdOf, type TrackedObject } from '@/utils/trackedObjects';

export function useGlobeSelection(objects: TrackedObject[]) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = objects.find((tracked) => noradIdOf(tracked) === selectedId);
  const motion = useMemo(
    () => selected && new OrbitCalculator().objectMotion(selected, new Date()),
    [selected],
  );
  const clearSelection = () => setSelectedId(null);
  return {
    selected,
    selectedId: selected ? selectedId : null,
    motion,
    select: setSelectedId,
    clearSelection,
  };
}
