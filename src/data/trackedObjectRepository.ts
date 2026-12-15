import type { OMMJsonObject } from 'satellite.js';

import type { TrackedObject, TrackedObjectKind } from '@/data/trackedObject';
import { DebrisSeed, SatelliteSeed } from '@/data/trackedObjectSeed';

export interface TrackedObjectRepository {
  listObjects(): Promise<TrackedObject[]>;
}

export class SeedRepository implements TrackedObjectRepository {
  listObjects() {
    return Promise.resolve([
      ...tagRecords('satellite', SatelliteSeed),
      ...tagRecords('debris', DebrisSeed),
    ]);
  }
}

export const trackedObjectRepository: TrackedObjectRepository = new SeedRepository();

function tagRecords(kind: TrackedObjectKind, records: OMMJsonObject[]): TrackedObject[] {
  return records.map((record) => ({ kind, record }));
}
