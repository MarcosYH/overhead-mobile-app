import { useEffect, useState } from 'react';

import { fetchUpcomingLaunches } from '@/services/launchLibrary.service';
import type { Launch } from '@/utils/launchParser';
import { mockLaunches, USE_LAUNCHES_MOCK } from '@/utils/launchMock';

type LaunchesState = {
  launches: Launch[];
  error: string | null;
  loading: boolean;
  refreshing: boolean;
};

const INITIAL_STATE: LaunchesState = { launches: [], error: null, loading: true, refreshing: false };

export function useUpcomingLaunches() {
  const [state, setState] = useState<LaunchesState>(INITIAL_STATE);

  useEffect(() => {
    let active = true;
    loadLaunches(false).then((loaded) => {
      if (active) setState(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  function reload() {
    setState(INITIAL_STATE);
    loadLaunches(true).then(setState);
  }

  function refresh() {
    setState((current) => ({ ...current, refreshing: true }));
    loadLaunches(true).then(setState);
  }

  return { ...state, reload, refresh };
}

async function loadLaunches(force: boolean): Promise<LaunchesState> {
  try {
    const launches = USE_LAUNCHES_MOCK
      ? mockLaunches()
      : await fetchUpcomingLaunches(force).catch(mockLaunches);
    return { launches: [...launches].sort((first, second) => first.net - second.net), error: null, loading: false, refreshing: false };
  } catch {
    return { launches: [], error: 'Impossible de charger les lancements.', loading: false, refreshing: false };
  }
}
