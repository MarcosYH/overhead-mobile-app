import type { TrackedObject } from '@/data/trackedObject';
import { TrackedObjectSeed } from '@/data/trackedObjectSeed';

export interface TrackedObjectRepository {
  listObjects(): Promise<TrackedObject[]>;
}

export class SeedRepository implements TrackedObjectRepository {
  listObjects() {
    return Promise.resolve(TrackedObjectSeed);
  }
}

export const trackedObjectRepository: TrackedObjectRepository = new SeedRepository();
