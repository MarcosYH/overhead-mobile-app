import type { OMMJsonObject } from 'satellite.js';

import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type TrackedObjectKind = 'plane' | 'satellite' | 'debris';

export type KindSelection = Record<TrackedObjectKind, boolean>;

export type KindCounts = Record<TrackedObjectKind, number>;

export type TrackedObject = {
  kind: TrackedObjectKind;
  record: OMMJsonObject;
};

export const KindTones: Record<TrackedObjectKind, ThemeColor> = {
  plane: 'accentGreen',
  satellite: 'accentPurple',
  debris: 'accentOrange',
};

export function noradIdOf(tracked: TrackedObject) {
  return Number(tracked.record.NORAD_CAT_ID);
}

export function filterByKinds(objects: TrackedObject[], kinds: KindSelection) {
  return objects.filter((tracked) => kinds[tracked.kind]);
}

export function countByKind(objects: TrackedObject[]): KindCounts {
  return objects.reduce<KindCounts>(
    (counts, tracked) => ({ ...counts, [tracked.kind]: counts[tracked.kind] + 1 }),
    { plane: 0, satellite: 0, debris: 0 },
  );
}
