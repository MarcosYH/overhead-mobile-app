import { useCallback, useEffect, useState } from 'react';

import { loadGroup } from '@/services/celestrakCache.service';
import { GlobeGroups, mergeGroups, type TrackedObject } from '@/utils/trackedObjects';

export function useGlobeObjects() {
  const [objects, setObjects] = useState<TrackedObject[]>([]);
  const loadObjects = useCallback(
    (refresh: boolean) =>
      loadGlobeObjects(refresh).then((loaded) => setObjects((current) => loaded ?? current)),
    [],
  );
  useEffect(() => {
    loadObjects(false);
  }, [loadObjects]);
  return { objects, refresh: () => loadObjects(true) };
}

async function loadGlobeObjects(refresh: boolean) {
  const results = await Promise.allSettled(GlobeGroups.map((entry) => loadTracked(entry, refresh)));
  if (results.every(({ status }) => status === 'rejected')) return null;
  return mergeGroups(results.map((result) => (result.status === 'fulfilled' ? result.value : [])));
}

async function loadTracked({ category, group }: (typeof GlobeGroups)[number], refresh: boolean) {
  const records = await loadGroup(group, refresh);
  return records.map((record): TrackedObject => ({ category, record }));
}
