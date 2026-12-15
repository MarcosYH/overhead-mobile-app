import type { OMMJsonObject } from 'satellite.js';

import type { TrackedObject, TrackedObjectKind } from '@/data/trackedObject';
import { DebrisSeed, SatelliteSeed } from '@/data/trackedObjectSeed';

export interface TrackedObjectRepository {
  listObjects(): Promise<TrackedObject[]>;
}

type CelestrakGroup = { kind: TrackedObjectKind; group: string };

const CELESTRAK_URL = process.env.EXPO_PUBLIC_CELESTRAK_URL;

const CelestrakGroups: CelestrakGroup[] = [
  { kind: 'satellite', group: 'visual' },
  { kind: 'debris', group: 'cosmos-2251-debris' },
];

export class CelestrakRepository implements TrackedObjectRepository {
  async listObjects() {
    const batches = await Promise.all(CelestrakGroups.map(fetchGroup));
    return batches.flat();
  }
}

export const trackedObjectRepository: TrackedObjectRepository = new CelestrakRepository();

export const SeedObjects = [
  ...tagRecords('satellite', SatelliteSeed),
  ...tagRecords('debris', DebrisSeed),
];

async function fetchGroup({ kind, group }: CelestrakGroup) {
  const response = await fetch(`${CELESTRAK_URL}?GROUP=${group}&FORMAT=json`);
  if (!response.ok) throw new Error(`CelesTrak ${group}: HTTP ${response.status}`);
  const records: OMMJsonObject[] = await response.json();
  return tagRecords(kind, records);
}

function tagRecords(kind: TrackedObjectKind, records: OMMJsonObject[]): TrackedObject[] {
  return records.map((record) => ({ kind, record }));
}
