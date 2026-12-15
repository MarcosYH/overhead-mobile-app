import { useCallback, useEffect, useState } from 'react';

import { trackedObjectRepository, type TrackedObject } from '@/services/globeObjects.service';
import { mockTrackedObjects, USE_SATELLITES_MOCK } from '@/utils/satelliteMock';

export function useTrackedObjects() {
  const [objects, setObjects] = useState<TrackedObject[]>([]);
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
