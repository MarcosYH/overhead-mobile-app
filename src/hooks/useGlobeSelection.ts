import { useMemo, useState } from 'react';

import { noradIdOf, type TrackedObject } from '@/services/globeObjects.service';
import { OrbitCalculator } from '@/utils/orbitCalculator';

export function useGlobeSelection(visible: TrackedObject[]) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = visible.find((tracked) => noradIdOf(tracked) === selectedId);
  const motion = useMemo(
    () => selected && new OrbitCalculator().objectMotion(selected, new Date()),
    [selected],
  );
  const clearSelection = () => setSelectedId(null);
  const clearing =
    <Value, Result>(action: (value: Value) => Result) =>
    (value: Value) => {
      clearSelection();
      return action(value);
    };
  return {
    selected,
    selectedId: selected ? selectedId : null,
    motion,
    select: setSelectedId,
    clearSelection,
    clearing,
  };
}
