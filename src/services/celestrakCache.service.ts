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
  const cached = await readCache(file, group);
  if (cached && !(refresh && isExpired(cached))) return cached.satellites;
  return downloadGroup(group, file).catch((error: unknown) => {
    if (!cached) throw error;
    return cached.satellites;
  });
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

async function downloadGroup(group: SatelliteGroup, file: File) {
  const satellites = parseSatellites(await queryGroup(group), group);
  await saveCache(file, satellites).catch(() => undefined);
  return satellites;
}

async function saveCache(file: File, satellites: Satellite[]) {
  const content: CacheContent = { fetchedAt: Date.now(), records: satellites };
  await file.write(JSON.stringify(content));
}
