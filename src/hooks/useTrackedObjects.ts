import { useCallback, useEffect, useState } from 'react';

import type { TrackedObject } from '@/data/trackedObject';
import { SeedObjects, trackedObjectRepository } from '@/data/trackedObjectRepository';

export function useTrackedObjects() {
  const [objects, setObjects] = useState<TrackedObject[]>(SeedObjects);
  const refresh = useCallback(
    () => trackedObjectRepository.listObjects().then(setObjects).catch(console.warn),
    [],
  );
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { objects, refresh };
}
