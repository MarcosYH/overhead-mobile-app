import { useCallback, useEffect, useState } from 'react';

import { loadGroup } from '@/services/celestrakCache.service';
import type { Satellite } from '@/utils/satelliteParser';
import { GlobeGroups, mergeGroups, type TrackedObject } from '@/utils/trackedObjects';

type GlobeState = { batches: Satellite[][]; objects: TrackedObject[]; error: string | null };

const INITIAL_STATE: GlobeState = { batches: [], objects: [], error: null };

const EMPTY_BATCH: Satellite[] = [];

export function useGlobeObjects() {
  const [state, setState] = useState(INITIAL_STATE);
  const [refreshing, setRefreshing] = useState(false);
  const loadObjects = useCallback(
    (force: boolean) =>
      Promise.allSettled(GlobeGroups.map(({ group }) => loadGroup(group, force))).then((results) =>
        setState((current) => nextState(current, results)),
      ),
    [],
  );
  useEffect(() => {
    loadObjects(false);
  }, [loadObjects]);
  const refresh = () => {
    setRefreshing(true);
    loadObjects(true).finally(() => setRefreshing(false));
  };
  return { objects: state.objects, error: state.error, refreshing, refresh };
}

function nextState(current: GlobeState, results: PromiseSettledResult<Satellite[]>[]): GlobeState {
  if (results.every(isRejected)) return failedState(current, results[0]?.reason);
  const batches = results.map((result) => (result.status === 'fulfilled' ? result.value : EMPTY_BATCH));
  if (batches.every((batch, index) => batch === current.batches[index])) return current;
  return { batches, objects: mergeGroups(batches.map(tagBatch)), error: null };
}

function isRejected(result: PromiseSettledResult<Satellite[]>): result is PromiseRejectedResult {
  return result.status === 'rejected';
}

function failedState(current: GlobeState, reason: unknown): GlobeState {
  if (current.objects.length > 0) return current;
  const error = reason instanceof Error ? reason.message : 'Impossible de charger les objets du globe.';
  return { ...current, error };
}

function tagBatch(batch: Satellite[], index: number): TrackedObject[] {
  return batch.map((record) => ({ category: GlobeGroups[index].category, record }));
}
