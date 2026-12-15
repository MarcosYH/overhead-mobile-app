import { useState } from 'react';

import type { KindSelection, TrackedObjectKind } from '@/data/trackedObject';

export type ObjectScope = 'nearby' | 'lowOrbit' | 'everything';
export type ObjectFilters = ReturnType<typeof useObjectFilters>;

export function useObjectFilters() {
  const [kinds, setKinds] = useState<KindSelection>({
    plane: true,
    satellite: true,
    debris: true,
  });
  const [scope, setScope] = useState<ObjectScope>('everything');
  const toggleKind = (kind: TrackedObjectKind) =>
    setKinds((current) => ({ ...current, [kind]: !current[kind] }));
  return { kinds, scope, toggleKind, selectScope: setScope };
}
