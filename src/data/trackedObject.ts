import type { OMMJsonObject } from 'satellite.js';

import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type TrackedObjectKind = 'plane' | 'satellite' | 'debris';

export type KindSelection = Record<TrackedObjectKind, boolean>;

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
