export type Launch = {
  id: string;
  net: number;
  windowStart: number | null;
  windowEnd: number | null;
  precision: string | null;
  status: string;
  rocket: string;
  mission: string;
  missionType: string | null;
  missionDescription: string | null;
  orbit: string | null;
  provider: string;
  location: string;
  pad: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  image: string | null;
  thumbnail: string | null;
  mapImage: string | null;
  videoUrl: string | null;
  live: boolean;
  probability: number | null;
  weather: string | null;
  orbitalCountYear: number | null;
};

type RawLaunch = Record<string, unknown> & {
  id: string;
  name: string;
  net: string;
};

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

export function parseLaunches(data: unknown): Launch[] {
  if (!isRecord(data) || !Array.isArray(data.results)) {
    throw new Error('Unexpected Launch Library response format.');
  }
  return data.results.filter(isRawLaunch).map(toLaunch);
}

function toLaunch(raw: RawLaunch): Launch {
  const providerName = text(raw, 'launch_service_provider', 'name') ?? 'Agence inconnue';
  const providerAbbrev = text(raw, 'launch_service_provider', 'abbrev');
  const video = firstVideo(read(raw, 'mission', 'vid_urls'));

  return {
    id: raw.id,
    net: Date.parse(raw.net),
    windowStart: date(raw, 'window_start'),
    windowEnd: date(raw, 'window_end'),
    precision: text(raw, 'net_precision', 'abbrev'),
    status: text(raw, 'status', 'abbrev') ?? 'TBD',
    rocket: (text(raw, 'rocket', 'configuration', 'name') ?? raw.name.split('|')[0].trim()).replace(/ Block 5$/, ''),
    mission: text(raw, 'mission', 'name') ?? raw.name.split('|').pop()?.trim() ?? raw.name,
    missionType: text(raw, 'mission', 'type'),
    missionDescription: text(raw, 'mission', 'description'),
    orbit: text(raw, 'mission', 'orbit', 'name'),
    provider: providerName.length > SHORT_PROVIDER_LENGTH && providerAbbrev ? providerAbbrev : providerName,
    location: shortSite(text(raw, 'pad', 'location', 'name') ?? 'Site inconnu'),
    pad: text(raw, 'pad', 'name'),
    country: text(raw, 'pad', 'country', 'name'),
    latitude: number(raw, 'pad', 'latitude'),
    longitude: number(raw, 'pad', 'longitude'),
    image: text(raw, 'image', 'image_url'),
    thumbnail: text(raw, 'image', 'thumbnail_url') ?? text(raw, 'image', 'image_url'),
    mapImage: text(raw, 'pad', 'map_image'),
    videoUrl: video?.url ?? null,
    live: read(raw, 'webcast_live') === true || video?.live === true,
    probability: number(raw, 'probability'),
    weather: text(raw, 'weather_concerns'),
    orbitalCountYear: number(raw, 'orbital_launch_attempt_count_year'),
  };
}

function shortSite(location: string) {
  const site = location.split(',')[0].trim();
  return SITE_NAMES[site] ?? site.replace(/ (Satellite )?Launch Center$/, '');
}

function firstVideo(value: unknown) {
  if (!Array.isArray(value)) return null;
  const video = value.find((item) => isRecord(item) && typeof item.url === 'string');
  return video ? { url: video.url as string, live: video.live === true } : null;
}

function read(value: unknown, ...path: string[]): unknown {
  return path.reduce<unknown>((current, key) => (isRecord(current) ? current[key] : undefined), value);
}

function text(value: unknown, ...path: string[]) {
  const result = read(value, ...path);
  return typeof result === 'string' && result.trim() !== '' ? result.trim() : null;
}

function number(value: unknown, ...path: string[]) {
  const result = read(value, ...path);
  return typeof result === 'number' && Number.isFinite(result) ? result : null;
}

function date(value: unknown, ...path: string[]) {
  const result = text(value, ...path);
  const timestamp = result ? Date.parse(result) : NaN;
  return Number.isFinite(timestamp) ? timestamp : null;
}

function isRawLaunch(value: unknown): value is RawLaunch {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.net === 'string' &&
    Number.isFinite(Date.parse(value.net))
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
