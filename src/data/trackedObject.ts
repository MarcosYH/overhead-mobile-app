import type { OMMJsonObject } from 'satellite.js';

export type TrackedObjectKind = 'plane' | 'satellite' | 'debris';

export type TrackedObject = {
  kind: TrackedObjectKind;
  record: OMMJsonObject;
};
