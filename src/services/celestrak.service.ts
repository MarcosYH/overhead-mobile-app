import type { OMMJsonObject } from 'satellite.js';

export type Satellite = OMMJsonObject & { NORAD_CAT_ID: number };

const CACHE_DURATION = 2 * 60 * 60 * 1000;
const STATIONS_URL =
  'https://celestrak.org/NORAD/elements/gp.php?GROUP=STATIONS&FORMAT=JSON';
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

let cache: { satellites: Satellite[]; savedAt: number } | undefined;
let request: Promise<Satellite[]> | undefined;

export function fetchSatellites(): Promise<Satellite[]> {
  if (cache && Date.now() - cache.savedAt < CACHE_DURATION) {
    return Promise.resolve(cache.satellites);
  }
  if (request) {
    return request;
  }

  request = fetch(STATIONS_URL)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`CelesTrak a répondu avec le statut ${response.status}.`);
      }

      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('CelesTrak n’a renvoyé aucun satellite.');
      }

      const satellites = data.map(parseSatellite);
      cache = { satellites, savedAt: Date.now() };
      return satellites;
    })
    .finally(() => {
      request = undefined;
    });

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
