import type { Launch } from '@/utils/launchParser';
import { parseLaunches } from '@/utils/launchParser';

const CACHE_DURATION = 30 * 60 * 1000;
const UPCOMING_URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=30&mode=normal&hide_recent_previous=true';

let cache: { launches: Launch[]; savedAt: number } | undefined;
let request: Promise<Launch[]> | undefined;

export function fetchUpcomingLaunches(force = false): Promise<Launch[]> {
  if (!force && cache && Date.now() - cache.savedAt < CACHE_DURATION) return Promise.resolve(cache.launches);
  if (request) return request;

  request = fetch(UPCOMING_URL)
    .then(async (response) => {
      if (response.status === 429) {
        throw new Error('Launch Library rate limit reached, try again in a few minutes.');
      }
      if (!response.ok) throw new Error(`Launch Library responded with status ${response.status}.`);

      const launches = parseLaunches(await response.json());
      cache = { launches, savedAt: Date.now() };
      return launches;
    })
    .catch((error: unknown) => {
      if (cache) return cache.launches;
      throw error;
    })
    .finally(() => {
      request = undefined;
    });

  return request;
}
