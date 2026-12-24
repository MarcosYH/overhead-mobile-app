import type { Satellite } from '@/utils/satelliteParser';
import type { SatelliteGroup } from '@/utils/satelliteCategories';
import { parseSatellites } from '@/utils/satelliteParser';

const CACHE_DURATION = 2 * 60 * 60 * 1000;
const ELEMENTS_URL = 'https://celestrak.org/NORAD/elements/gp.php';

const cache = new Map<SatelliteGroup, { satellites: Satellite[]; savedAt: number }>();
const requests = new Map<SatelliteGroup, Promise<Satellite[]>>();

export function fetchSatellites(group: SatelliteGroup): Promise<Satellite[]> {
  const cached = cache.get(group);
  if (cached && Date.now() - cached.savedAt < CACHE_DURATION) return Promise.resolve(cached.satellites);
  const pendingRequest = requests.get(group);
  if (pendingRequest) return pendingRequest;

  const request = fetch(`${ELEMENTS_URL}?GROUP=${group}&FORMAT=JSON`)
    .then(async (response) => {
      if (!response.ok) throw new Error(`CelesTrak (${group}) responded with status ${response.status}.`);

      const satellites = parseSatellites(await response.json(), group);
      cache.set(group, { satellites, savedAt: Date.now() });
      return satellites;
    })
    .finally(() => {
      requests.delete(group);
    });

  requests.set(group, request);
  return request;
}
