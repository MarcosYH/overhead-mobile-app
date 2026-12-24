import type { OMMJsonObject } from 'satellite.js';

export type Satellite = OMMJsonObject & { NORAD_CAT_ID: number };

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

export function parseSatellites(data: unknown, group: string): Satellite[] {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`CelesTrak n’a renvoyé aucun satellite pour le groupe ${group}.`);
  }
  return data.map(parseSatellite);
}

function parseSatellite(value: unknown): Satellite {
  if (!isSatellite(value)) {
    throw new Error('Format de réponse CelesTrak inattendu.');
  }
  return value;
}

function isSatellite(value: unknown): value is Satellite {
  return (
    isRecord(value) &&
    typeof value.OBJECT_NAME === 'string' &&
    typeof value.OBJECT_ID === 'string' &&
    typeof value.EPOCH === 'string' &&
    typeof value.NORAD_CAT_ID === 'number' &&
    NUMERIC_FIELDS.every((field) => isNumber(value[field]))
  );
}

function isNumber(value: unknown) {
  return (typeof value === 'number' || typeof value === 'string') && Number.isFinite(Number(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
