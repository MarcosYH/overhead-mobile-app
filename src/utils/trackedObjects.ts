import type { OMMJsonObject } from 'satellite.js';

import type { ThemeColor } from '@/designSystem/abstracts/colors';
import type { SatelliteGroup } from '@/services/celestrak.service';

export type TrackedObjectCategory = 'plane' | 'satellite' | 'debris';

export type TrackedObject = {
  category: TrackedObjectCategory;
  record: OMMJsonObject;
};

export type CategorySelection = Record<TrackedObjectCategory, boolean>;

export type CategoryCounts = Record<TrackedObjectCategory, number>;

export const CategoryTones: Record<TrackedObjectCategory, ThemeColor> = {
  plane: 'accentGreen',
  satellite: 'accentPurple',
  debris: 'accentOrange',
};

export const GlobeGroups: readonly { category: TrackedObjectCategory; group: SatelliteGroup }[] = [
  { category: 'satellite', group: 'ACTIVE' },
  { category: 'satellite', group: 'STATIONS' },
  { category: 'debris', group: 'COSMOS-2251-DEBRIS' },
  { category: 'debris', group: 'IRIDIUM-33-DEBRIS' },
  { category: 'debris', group: 'FENGYUN-1C-DEBRIS' },
];

export function mergeGroups(batches: TrackedObject[][]): TrackedObject[] {
  const unique = new Map<number, TrackedObject>();
  batches.flat().forEach((tracked) => {
    if (!unique.has(noradIdOf(tracked))) unique.set(noradIdOf(tracked), tracked);
  });
  return [...unique.values()];
}

export function noradIdOf(tracked: TrackedObject) {
  return Number(tracked.record.NORAD_CAT_ID);
}
