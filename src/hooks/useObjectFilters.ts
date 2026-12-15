import { useState } from 'react';

import type { TrackedObject, TrackedObjectKind } from '@/services/globeObjects.service';
import { useUserPosition } from '@/hooks/useUserPosition';
import { OrbitCalculator, type Observer } from '@/utils/orbitCalculator';

export type ObjectScope = 'nearby' | 'lowOrbit' | 'everything';
export type ObjectFilters = ReturnType<typeof useObjectFilters>;
type FilterCriteria = Pick<ObjectFilters, 'kinds' | 'scope' | 'observer'>;

export type KindSelection = Record<TrackedObjectKind, boolean>;

export type KindCounts = Record<TrackedObjectKind, number>;

export function useObjectFilters() {
  const [kinds, setKinds] = useState<KindSelection>({
    plane: true,
    satellite: true,
    debris: true,
  });
  const [scope, setScope] = useState<ObjectScope>('everything');
  const [observer, setObserver] = useState<Observer | null>(null);
  const findPosition = useUserPosition();
  const toggleKind = (kind: TrackedObjectKind) =>
    setKinds((current) => ({ ...current, [kind]: !current[kind] }));
  const selectScope = async (next: ObjectScope) => {
    if (next === 'nearby') {
      const coords = await findPosition();
      if (!coords) return;
      setObserver(coords);
    }
    setScope(next);
  };
  return { kinds, scope, observer, toggleKind, selectScope };
}

export function filterObjects(
  objects: TrackedObject[],
  { kinds, scope, observer }: FilterCriteria,
) {
  const shown = filterByKinds(objects, kinds);
  const calculator = new OrbitCalculator();
  if (scope === 'lowOrbit') return calculator.lowOrbitObjects(shown, new Date());
  if (scope === 'nearby' && observer)
    return calculator.overheadObjects(shown, observer, new Date());
  return shown;
}

export function filterByKinds(objects: TrackedObject[], kinds: KindSelection) {
  return objects.filter((tracked) => kinds[tracked.kind]);
}

export function countByKind(objects: TrackedObject[]): KindCounts {
  return objects.reduce<KindCounts>(
    (counts, tracked) => ({ ...counts, [tracked.kind]: counts[tracked.kind] + 1 }),
    { plane: 0, satellite: 0, debris: 0 },
  );
}
