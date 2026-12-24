import { useState } from 'react';

import type { FilterCriteria, ObjectScope } from '@/components/Globe3D/Globe3D';
import { DEFAULT_CRITERIA } from '@/constants/globeFilters';
import { useUserPosition } from '@/hooks/useUserPosition';
import type { Observer } from '@/utils/orbitCalculator';
import type { TrackedObjectCategory } from '@/utils/trackedObjects';

export type ObjectFilters = ReturnType<typeof useObjectFilters>;

export function useObjectFilters() {
  const [criteria, setCriteria] = useState<FilterCriteria>(DEFAULT_CRITERIA);
  const findPosition = useUserPosition();
  const toggleCategory = (category: TrackedObjectCategory) =>
    setCriteria((current) => withCategory(current, category));
  const selectScope = async (scope: ObjectScope) => {
    const observer = scope === 'nearby' ? await findPosition() : null;
    if (scope === 'nearby' && !observer) return;
    setCriteria((current) => withScope(current, scope, observer));
  };
  return { criteria, toggleCategory, selectScope };
}

function withCategory(current: FilterCriteria, category: TrackedObjectCategory): FilterCriteria {
  const categories = { ...current.categories, [category]: !current.categories[category] };
  return { ...current, categories };
}

function withScope(
  current: FilterCriteria,
  scope: ObjectScope,
  observer: Observer | null,
): FilterCriteria {
  if (current.scope === scope && current.observer === observer) return current;
  return { ...current, scope, observer };
}
