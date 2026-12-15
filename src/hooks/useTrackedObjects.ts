import { useEffect, useState } from 'react';

import type { TrackedObject, TrackedObjectKind } from '@/data/trackedObject';
import { trackedObjectRepository } from '@/data/trackedObjectRepository';

export type KindCounts = Record<TrackedObjectKind, number>;

export function useTrackedObjects() {
  const [objects, setObjects] = useState<TrackedObject[]>([]);
  useEffect(() => {
    trackedObjectRepository.listObjects().then(setObjects);
  }, []);
  return { objects, counts: countByKind(objects) };
}

function countByKind(objects: TrackedObject[]): KindCounts {
  return objects.reduce<KindCounts>(
    (counts, tracked) => ({ ...counts, [tracked.kind]: counts[tracked.kind] + 1 }),
    { plane: 0, satellite: 0, debris: 0 },
  );
}
