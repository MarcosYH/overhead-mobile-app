import { useState } from 'react';

import type { TrackedObject, TrackedObjectCategory } from '@/services/globeObjects.service';
import { useUserPosition } from '@/hooks/useUserPosition';
import { OrbitCalculator, type Observer } from '@/utils/orbitCalculator';

export type ObjectScope = 'nearby' | 'lowOrbit' | 'everything';
export type ObjectFilters = ReturnType<typeof useObjectFilters>;
type FilterCriteria = Pick<ObjectFilters, 'categories' | 'scope' | 'observer'>;

export type CategorySelection = Record<TrackedObjectCategory, boolean>;

export type CategoryCounts = Record<TrackedObjectCategory, number>;

export function useObjectFilters() {
  const [categories, setCategories] = useState<CategorySelection>({
    plane: true,
    satellite: true,
    debris: true,
  });
  const [scope, setScope] = useState<ObjectScope>('everything');
  const [observer, setObserver] = useState<Observer | null>(null);
  const findPosition = useUserPosition();
  const toggleCategory = (category: TrackedObjectCategory) =>
    setCategories((current) => ({ ...current, [category]: !current[category] }));
  const selectScope = async (next: ObjectScope) => {
    if (next === 'nearby') {
      const coords = await findPosition();
      if (!coords) return;
      setObserver(coords);
    }
    setScope(next);
  };
  return { categories, scope, observer, toggleCategory, selectScope };
}

export function filterObjects(
  objects: TrackedObject[],
  { categories, scope, observer }: FilterCriteria,
) {
  const shown = filterByCategories(objects, categories);
  const calculator = new OrbitCalculator();
  if (scope === 'lowOrbit') return calculator.lowOrbitObjects(shown, new Date());
  if (scope === 'nearby' && observer)
    return calculator.overheadObjects(shown, observer, new Date());
  return shown;
}

export function filterByCategories(objects: TrackedObject[], categories: CategorySelection) {
  return objects.filter((tracked) => categories[tracked.category]);
}

export function countByCategory(objects: TrackedObject[]): CategoryCounts {
  return objects.reduce<CategoryCounts>(
    (counts, tracked) => ({ ...counts, [tracked.category]: counts[tracked.category] + 1 }),
    { plane: 0, satellite: 0, debris: 0 },
  );
}
