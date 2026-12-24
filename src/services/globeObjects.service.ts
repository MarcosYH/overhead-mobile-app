import type { OMMJsonObject } from 'satellite.js';

import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type TrackedObjectCategory = 'plane' | 'satellite' | 'debris';

export type TrackedObject = {
  category: TrackedObjectCategory;
  record: OMMJsonObject;
};

export const CategoryTones: Record<TrackedObjectCategory, ThemeColor> = {
  plane: 'accentGreen',
  satellite: 'accentPurple',
  debris: 'accentOrange',
};

export interface TrackedObjectRepository {
  listObjects(): Promise<TrackedObject[]>;
}

type CelestrakGroup = { category: TrackedObjectCategory; group: string };

const CELESTRAK_URL = process.env.EXPO_PUBLIC_CELESTRAK_URL;

const CelestrakGroups: CelestrakGroup[] = [
  { category: 'satellite', group: 'visual' },
  { category: 'debris', group: 'cosmos-2251-debris' },
];

export class CelestrakRepository implements TrackedObjectRepository {
  async listObjects() {
    const batches = await Promise.all(CelestrakGroups.map(fetchGroup));
    return batches.flat();
  }
}

export const trackedObjectRepository: TrackedObjectRepository = new CelestrakRepository();

async function fetchGroup({ category, group }: CelestrakGroup) {
  const response = await fetch(`${CELESTRAK_URL}?GROUP=${group}&FORMAT=json`);
  if (!response.ok) throw new Error(`CelesTrak ${group}: HTTP ${response.status}`);
  const records: OMMJsonObject[] = await response.json();
  return tagRecords(category, records);
}

function tagRecords(category: TrackedObjectCategory, records: OMMJsonObject[]): TrackedObject[] {
  return records.map((record) => ({ category, record }));
}

export function noradIdOf(tracked: TrackedObject) {
  return Number(tracked.record.NORAD_CAT_ID);
}
