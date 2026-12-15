import type { OMMJsonObject } from 'satellite.js';

import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type TrackedObjectKind = 'plane' | 'satellite' | 'debris';

export type TrackedObject = {
  kind: TrackedObjectKind;
  record: OMMJsonObject;
};

export const KindTones: Record<TrackedObjectKind, ThemeColor> = {
  plane: 'accentGreen',
  satellite: 'accentPurple',
  debris: 'accentOrange',
};
