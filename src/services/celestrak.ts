import type { OMMJsonObject } from 'satellite.js';

import type { ObjectKind } from '@/types/sky';

import { fetchJson, HttpError } from './http';
import { readJson, removeKeys, StorageKeys, writeJson } from './storage';

const GP_URL = 'https://celestrak.org/NORAD/elements/gp.php';

/** CelesTrak refreshes its data every 2 h and blocks clients that download too often (403). */
const MAX_AGE_MS = 24 * 3600_000;
/** After a 403, CelesTrak only serves the group again once its data has changed (every 2 h). */
const RETRY_AFTER_BLOCK_MS = 2 * 3600_000;
/** Android's AsyncStorage rows are limited in size, so big groups are stored in chunks. */
const CHUNK_SIZE = 600;

export type OrbitGroup = {
  id: string;
  label: string;
  kind: Exclude<ObjectKind, 'aircraft'>;
  /** Owner shown in the detail sheet when CelesTrak's GP data does not give one */
  owner?: string;
  /** Keeps the phone fast: SGP4 runs on every object every few seconds */
  limit?: number;
};

export const ORBIT_GROUPS: OrbitGroup[] = [
  { id: 'stations', label: 'Stations spatiales', kind: 'satellite' },
  { id: 'starlink', label: 'Starlink', kind: 'satellite', owner: 'États-Unis (SpaceX)', limit: 2500 },
  { id: 'gps-ops', label: 'GPS', kind: 'satellite', owner: 'États-Unis (US Space Force)' },
  { id: 'geo', label: 'Géostationnaires', kind: 'satellite' },
  { id: 'cosmos-2251-debris', label: 'Débris COSMOS 2251', kind: 'debris', owner: 'Russie' },
  { id: 'iridium-33-debris', label: 'Débris IRIDIUM 33', kind: 'debris', owner: 'États-Unis' },
];

// Only the fields SGP4 needs, to keep the cache small.
const OMM_FIELDS = [
  'OBJECT_NAME',
  'OBJECT_ID',
  'EPOCH',
  'MEAN_MOTION',
  'ECCENTRICITY',
  'INCLINATION',
  'RA_OF_ASC_NODE',
  'ARG_OF_PERICENTER',
  'MEAN_ANOMALY',
  'NORAD_CAT_ID',
  'ELEMENT_SET_NO',
  'REV_AT_EPOCH',
  'BSTAR',
  'MEAN_MOTION_DOT',
  'MEAN_MOTION_DDOT',
] as const;

type CompactOmm = (string | number)[];

function compact(omm: OMMJsonObject): CompactOmm {
  return OMM_FIELDS.map((field) => omm[field] as string | number);
}

function expand(values: CompactOmm): OMMJsonObject {
  const omm: Record<string, unknown> = {};
  OMM_FIELDS.forEach((field, i) => {
    omm[field] = values[i];
  });
  return omm as OMMJsonObject;
}

type CacheMeta = { fetchedAt: number; chunks: number };

async function readCache(group: string): Promise<{ meta: CacheMeta; records: OMMJsonObject[] } | null> {
  const meta = await readJson<CacheMeta>(StorageKeys.orbitsMeta(group));
  if (!meta) return null;
  const records: OMMJsonObject[] = [];
  for (let i = 0; i < meta.chunks; i++) {
    const chunk = await readJson<CompactOmm[]>(StorageKeys.orbitsChunk(group, i));
    if (!chunk) return null;
    for (const values of chunk) records.push(expand(values));
  }
  return { meta, records };
}

async function writeCache(group: string, records: OMMJsonObject[]): Promise<void> {
  const previous = await readJson<CacheMeta>(StorageKeys.orbitsMeta(group));
  const chunks = Math.ceil(records.length / CHUNK_SIZE);
  for (let i = 0; i < chunks; i++) {
    const slice = records.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE).map(compact);
    await writeJson(StorageKeys.orbitsChunk(group, i), slice);
  }
  if (previous && previous.chunks > chunks) {
    const stale = [];
    for (let i = chunks; i < previous.chunks; i++) stale.push(StorageKeys.orbitsChunk(group, i));
    await removeKeys(stale);
  }
  await writeJson(StorageKeys.orbitsMeta(group), { fetchedAt: Date.now(), chunks });
}

export type GroupResult = {
  group: OrbitGroup;
  records: OMMJsonObject[];
  fetchedAt: number;
  /** true when the download failed and the (old) cache is used */
  stale: boolean;
};

/**
 * Orbits of one group: from the cache if it is less than a day old,
 * otherwise downloaded once and cached. If the download fails, the old cache is used.
 */
export async function loadGroup(group: OrbitGroup, force = false): Promise<GroupResult | null> {
  const cached = await readCache(group.id);
  if (cached && !force && Date.now() - cached.meta.fetchedAt < MAX_AGE_MS) {
    return { group, records: cached.records, fetchedAt: cached.meta.fetchedAt, stale: false };
  }

  // CelesTrak refused this group recently (403, limit per IP address): do not ask again before 2 h.
  const blockedAt = await readJson<number>(StorageKeys.orbitsBlocked(group.id));
  if (blockedAt && Date.now() - blockedAt < RETRY_AFTER_BLOCK_MS) {
    return cached ? { group, records: cached.records, fetchedAt: cached.meta.fetchedAt, stale: true } : null;
  }

  try {
    const url = `${GP_URL}?GROUP=${encodeURIComponent(group.id)}&FORMAT=json`;
    let records = await fetchJson<OMMJsonObject[]>(url, {}, 60_000);
    if (!Array.isArray(records) || records.length === 0) throw new Error(`Empty group ${group.id}`);
    if (group.limit) records = records.slice(0, group.limit);
    await writeCache(group.id, records);
    return { group, records, fetchedAt: Date.now(), stale: false };
  } catch (error) {
    // 403 = "GP data has not updated since your last successful download": same IP, less than 2 h ago.
    if (error instanceof HttpError && error.status === 403) {
      await writeJson(StorageKeys.orbitsBlocked(group.id), Date.now());
    }
    if (cached) return { group, records: cached.records, fetchedAt: cached.meta.fetchedAt, stale: true };
    console.warn(`[celestrak] ${group.id}:`, error);
    return null;
  }
}
