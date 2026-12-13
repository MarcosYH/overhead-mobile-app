import type { OMMJsonObject } from 'satellite.js';

export type Satellite = OMMJsonObject & { NORAD_CAT_ID: number };

export const SATELLITE_GROUPS = [
  { id: 'STATIONS', label: 'Stations spatiales' },
  { id: 'WEATHER', label: 'Satellites météo' },
  { id: 'GNSS', label: 'Navigation (GNSS)' },
] as const;

export type SatelliteGroup = (typeof SATELLITE_GROUPS)[number]['id'];

const CACHE_DURATION = 2 * 60 * 60 * 1000;
const ELEMENTS_URL = 'https://celestrak.org/NORAD/elements/gp.php';
const NUMERIC_FIELDS = [
  'MEAN_MOTION',
  'ECCENTRICITY',
  'INCLINATION',
  'RA_OF_ASC_NODE',
  'ARG_OF_PERICENTER',
  'MEAN_ANOMALY',
  'ELEMENT_SET_NO',
  'BSTAR',
  'MEAN_MOTION_DOT',
  'MEAN_MOTION_DDOT',
] as const;

const cache = new Map<SatelliteGroup, { satellites: Satellite[]; savedAt: number }>();
const requests = new Map<SatelliteGroup, Promise<Satellite[]>>();

export function fetchSatellites(group: SatelliteGroup = 'STATIONS'): Promise<Satellite[]> {
  const cached = cache.get(group);
  if (cached && Date.now() - cached.savedAt < CACHE_DURATION) {
    return Promise.resolve(cached.satellites);
  }
  const pendingRequest = requests.get(group);
  if (pendingRequest) {
    return pendingRequest;
  }

  const request = fetch(`${ELEMENTS_URL}?GROUP=${group}&FORMAT=JSON`)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `CelesTrak (${group}) a répondu avec le statut ${response.status}.`,
        );
      }

      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error(`CelesTrak n’a renvoyé aucun satellite pour le groupe ${group}.`);
      }

      const satellites = data.map(parseSatellite);
      cache.set(group, { satellites, savedAt: Date.now() });
      return satellites;
    })
    .finally(() => {
      requests.delete(group);
    });

  requests.set(group, request);
  return request;
}

function parseSatellite(value: unknown): Satellite {
  if (!isSatellite(value)) {
    throw new Error('Format de réponse CelesTrak inattendu.');
  }
  return value;
}

function isSatellite(value: unknown): value is Satellite {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.OBJECT_NAME === 'string' &&
    typeof value.OBJECT_ID === 'string' &&
    typeof value.EPOCH === 'string' &&
    typeof value.NORAD_CAT_ID === 'number' &&
    NUMERIC_FIELDS.every((field) => isNumber(value[field]))
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNumber(value: unknown) {
  return (
    (typeof value === 'number' || typeof value === 'string') &&
    Number.isFinite(Number(value))
  );
}
