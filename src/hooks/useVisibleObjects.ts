import { useMemo } from 'react';

import { filterObjects, useObjectFilters } from '@/hooks/useObjectFilters';
import { useTrackedObjects } from '@/hooks/useTrackedObjects';

export function useVisibleObjects() {
  const { objects } = useTrackedObjects();
  const filters = useObjectFilters();
  const { kinds, scope, observer } = filters;
  const visible = useMemo(
    () => filterObjects(objects, { kinds, scope, observer }),
    [objects, kinds, scope, observer],
  );
  return { visible, filters };
}
