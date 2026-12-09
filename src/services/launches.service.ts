import { readJson, StorageKeys, writeJson } from '@/lib';

import { fetchJson } from './http.client';

// Without a key the API allows ~15 requests per hour: results are cached for 1 hour.
const API_URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=30&mode=normal';
const CACHE_MAX_AGE_MS = 3600_000;

export type Launch = {
  id: string;
  rocket: string;
  mission: string;
  provider: string;
  site: string;
  country?: string;
  net: number;
  status: string;
};

type LL2Launch = {
  id: string;
  name: string;
  net: string;
  status?: { abbrev?: string } | null;
  rocket?: { configuration?: { name?: string } | null } | null;
  mission?: { name?: string } | null;
  launch_service_provider?: { name?: string; abbrev?: string } | null;
  pad?: {
    name?: string;
    location?: { name?: string } | null;
    country?: { name?: string } | null;
  } | null;
};

type LL2Response = { results: LL2Launch[] };

function shortSite(location?: string): string {
  const first = (location ?? '').split(',')[0].trim();
  const names: Record<string, string> = {
    'Cape Canaveral SFS': 'Cap Canaveral',
    'Kennedy Space Center': 'Cap Canaveral',
    'Guiana Space Centre': 'Kourou',
    'Vandenberg SFB': 'Vandenberg',
    'Baikonur Cosmodrome': 'Baïkonour',
    'Rocket Lab Launch Complex 1': 'Mahia',
    'Rocket Lab Launch Complex 2': 'Wallops',
  };
  return names[first] ?? first.replace(/ (Satellite )?Launch Center$/, '');
}

function toLaunch(item: LL2Launch): Launch {
  const [namedRocket, namedMission] = item.name.split('|').map((part) => part.trim());
  const provider = item.launch_service_provider;
  const providerName =
    provider?.name && provider.name.length <= 18 ? provider.name : (provider?.abbrev ?? provider?.name ?? 'Inconnu');
  return {
    id: item.id,
    rocket: (item.rocket?.configuration?.name ?? namedRocket ?? 'Fusée').replace(/ Block 5$/, ''),
    mission: item.mission?.name ?? namedMission ?? '',
    provider: providerName,
    site: shortSite(item.pad?.location?.name),
    country: item.pad?.country?.name ?? undefined,
    net: Date.parse(item.net),
    status: item.status?.abbrev ?? '',
  };
}

type Cache = { fetchedAt: number; launches: Launch[] };

export type LaunchesResult = Cache & { stale: boolean };

export async function loadLaunches(force = false): Promise<LaunchesResult> {
  const cached = await readJson<Cache>(StorageKeys.launches);
  if (cached && !force && Date.now() - cached.fetchedAt < CACHE_MAX_AGE_MS) {
    return { ...cached, stale: false };
  }
  try {
    const data = await fetchJson<LL2Response>(API_URL, {}, 20_000);
    const launches = data.results.map(toLaunch).filter((l) => Number.isFinite(l.net));
    const fresh = { fetchedAt: Date.now(), launches };
    await writeJson(StorageKeys.launches, fresh);
    return { ...fresh, stale: false };
  } catch (error) {
    // Rate limit (429) or offline: keep showing the last list.
    if (cached) return { ...cached, stale: true };
    throw error;
  }
}
