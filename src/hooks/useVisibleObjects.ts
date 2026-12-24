import { useMemo } from 'react';

import { filterObjects, useObjectFilters } from '@/hooks/useObjectFilters';
import { useTrackedObjects } from '@/hooks/useTrackedObjects';

export function useVisibleObjects() {
  const { objects } = useTrackedObjects();
  const filters = useObjectFilters();
  const { categories, scope, observer } = filters;
  const visible = useMemo(
    () => filterObjects(objects, { categories, scope, observer }),
    [objects, categories, scope, observer],
  );
  return { visible, filters };
}
