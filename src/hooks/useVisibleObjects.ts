import { useMemo } from 'react';

import { useGlobeObjects } from '@/hooks/useGlobeObjects';
import { filterObjects, useObjectFilters } from '@/hooks/useObjectFilters';

export function useVisibleObjects() {
  const { objects, refreshing, refresh } = useGlobeObjects();
  const filters = useObjectFilters();
  const { categories, scope, observer } = filters;
  const visible = useMemo(
    () => filterObjects(objects, { categories, scope, observer }),
    [objects, categories, scope, observer],
  );
  return { visible, filters, refreshing, refresh };
}
