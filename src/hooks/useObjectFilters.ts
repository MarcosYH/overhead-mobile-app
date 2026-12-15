import { useState } from 'react';

import {
  filterByKinds,
  type KindSelection,
  type TrackedObject,
  type TrackedObjectKind,
} from '@/data/trackedObject';
import { useUserPosition } from '@/hooks/useUserPosition';
import { OrbitCalculator, type Observer } from '@/orbit/orbitCalculator';

export type ObjectScope = 'nearby' | 'lowOrbit' | 'everything';
export type ObjectFilters = ReturnType<typeof useObjectFilters>;
type FilterCriteria = Pick<ObjectFilters, 'kinds' | 'scope' | 'observer'>;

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
