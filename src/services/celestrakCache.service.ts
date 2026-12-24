import { File, Paths } from 'expo-file-system';

import type { SatelliteGroup } from '@/services/celestrak.service';
import type { Satellite } from '@/utils/satelliteParser';
import { queryGroup } from '@/services/celestrak.service';
import { mockSatellites, USE_SATELLITES_MOCK } from '@/utils/satelliteMock';
import { parseSatellites } from '@/utils/satelliteParser';

type CacheContent = { fetchedAt: number; records: unknown[] };

type CachedGroup = { fetchedAt: number; satellites: Satellite[] };

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const pendingLoads = new Map<SatelliteGroup, Promise<Satellite[]>>();

const loadedGroups = new Map<SatelliteGroup, CachedGroup>();

export function loadGroup(group: SatelliteGroup, refresh: boolean): Promise<Satellite[]> {
  if (USE_SATELLITES_MOCK) return Promise.resolve(mockSatellites(group));
  return pendingLoads.get(group) ?? startLoad(group, refresh);
}

function startLoad(group: SatelliteGroup, refresh: boolean) {
  const load = resolveGroup(group, refresh).finally(() => pendingLoads.delete(group));
  pendingLoads.set(group, load);
  return load;
}

async function resolveGroup(group: SatelliteGroup, refresh: boolean) {
  const file = new File(Paths.document, `celestrak-${group.toLowerCase()}.json`);
  const cached = loadedGroups.get(group) ?? (await readCache(file, group));
  const resolved =
    cached && !(refresh && isExpired(cached)) ? cached : await downloadOrCached(group, file, cached);
  loadedGroups.set(group, resolved);
  return resolved.satellites;
}

async function readCache(file: File, group: SatelliteGroup): Promise<CachedGroup | null> {
  try {
    const content: unknown = JSON.parse(await file.text());
    if (!isCacheContent(content)) return null;
    return { fetchedAt: content.fetchedAt, satellites: parseSatellites(content.records, group) };
  } catch {
    return null;
  }
}

function isCacheContent(value: unknown): value is CacheContent {
  return (
    typeof value === 'object' &&
    value !== null &&
    'fetchedAt' in value &&
    typeof value.fetchedAt === 'number' &&
    'records' in value &&
    Array.isArray(value.records)
  );
}

function isExpired({ fetchedAt }: CachedGroup) {
  return Date.now() - fetchedAt > MAX_AGE_MS;
}

function downloadOrCached(group: SatelliteGroup, file: File, cached: CachedGroup | null) {
  return downloadGroup(group, file).catch((error: unknown) => {
    if (!cached) throw error;
    return cached;
  });
}

async function downloadGroup(group: SatelliteGroup, file: File): Promise<CachedGroup> {
  const satellites = parseSatellites(await queryGroup(group), group);
  const downloaded = { fetchedAt: Date.now(), satellites };
  await saveCache(file, downloaded).catch(() => undefined);
  return downloaded;
}

async function saveCache(file: File, { fetchedAt, satellites }: CachedGroup) {
  const content: CacheContent = { fetchedAt, records: satellites };
  const draft = new File(`${file.uri}.tmp`);
  await draft.write(JSON.stringify(content));
  await draft.move(file, { overwrite: true });
}
