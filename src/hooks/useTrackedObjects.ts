import { useCallback, useEffect, useState } from 'react';

import type { TrackedObject } from '@/data/trackedObject';
import { SeedObjects, trackedObjectRepository } from '@/data/trackedObjectRepository';
import { mockTrackedObjects, USE_SATELLITES_MOCK } from '@/utils/satelliteMock';

export function useTrackedObjects() {
  const [objects, setObjects] = useState<TrackedObject[]>(SeedObjects);
  const refresh = useCallback(
    () =>
      (USE_SATELLITES_MOCK ? Promise.resolve(mockTrackedObjects()) : trackedObjectRepository.listObjects())
        .catch(mockTrackedObjects)
        .then(setObjects),
    [],
  );
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { objects, refresh };
}
