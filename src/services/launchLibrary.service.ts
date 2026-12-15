export type Launch = {
  id: string;
  net: number;
  status: string;
  rocket: string;
  mission: string;
  provider: string;
  location: string;
};

type RawLaunch = {
  id: string;
  name: string;
  net: string;
  status: { abbrev: string };
  rocket: { configuration: { name: string } };
  mission: { name: string } | null;
  launch_service_provider: { name: string; abbrev: string | null };
  pad: { location: { name: string } };
};

const CACHE_DURATION = 30 * 60 * 1000;
const UPCOMING_URL = 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=30&mode=normal&hide_recent_previous=true';
const SHORT_PROVIDER_LENGTH = 18;
const SITE_NAMES: Record<string, string> = {
  'Cape Canaveral SFS': 'Cap Canaveral',
  'Kennedy Space Center': 'Cap Canaveral',
  'Guiana Space Centre': 'Kourou',
  'Vandenberg SFB': 'Vandenberg',
  'Baikonur Cosmodrome': 'Baïkonour',
  'Rocket Lab Launch Complex 1': 'Mahia',
  'Rocket Lab Launch Complex 2': 'Wallops',
};

let cache: { launches: Launch[]; savedAt: number } | undefined;
let request: Promise<Launch[]> | undefined;

export function fetchUpcomingLaunches(force = false): Promise<Launch[]> {
  if (!force && cache && Date.now() - cache.savedAt < CACHE_DURATION) return Promise.resolve(cache.launches);
  if (request) return request;

  request = fetch(UPCOMING_URL)
    .then(async (response) => {
      if (response.status === 429) {
        throw new Error('Trop de requêtes vers Launch Library. Réessaie dans quelques minutes.');
      }
      if (!response.ok) throw new Error(`Launch Library a répondu avec le statut ${response.status}.`);

      const data: unknown = await response.json();
      if (!isRecord(data) || !Array.isArray(data.results)) {
        throw new Error('Format de réponse Launch Library inattendu.');
      }

      const launches = data.results.filter(isRawLaunch).map(toLaunch);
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

function toLaunch(raw: RawLaunch): Launch {
  const { name, abbrev } = raw.launch_service_provider;
  return {
    id: raw.id,
    net: Date.parse(raw.net),
    status: raw.status.abbrev,
    rocket: raw.rocket.configuration.name.replace(/ Block 5$/, ''),
    mission: raw.mission?.name ?? raw.name.split('|').pop()?.trim() ?? raw.name,
    provider: name.length > SHORT_PROVIDER_LENGTH && abbrev ? abbrev : name,
    location: shortSite(raw.pad.location.name),
  };
}

function shortSite(location: string) {
  const site = location.split(',')[0].trim();
  return SITE_NAMES[site] ?? site.replace(/ (Satellite )?Launch Center$/, '');
}

function isRawLaunch(value: unknown): value is RawLaunch {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.net === 'string' &&
    isRecord(value.status) &&
    isRecord(value.rocket) &&
    isRecord(value.rocket.configuration) &&
    isRecord(value.launch_service_provider) &&
    isRecord(value.pad) &&
    isRecord(value.pad.location)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
