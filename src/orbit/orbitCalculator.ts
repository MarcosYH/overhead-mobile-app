import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
} from 'satellite.js';

import type { TrackedObject, TrackedObjectKind } from '@/data/trackedObject';

export type GeodeticPosition = {
  noradId: number;
  kind: TrackedObjectKind;
  latitude: number;
  longitude: number;
  altitude: number;
};

export class OrbitCalculator {
  geodeticPositions(objects: TrackedObject[], date: Date): GeodeticPosition[] {
    const siderealTime = gstime(date);
    return objects.flatMap((tracked) => locateObject(tracked, date, siderealTime) ?? []);
  }
}

function locateObject(tracked: TrackedObject, date: Date, siderealTime: number) {
  const state = propagate(json2satrec(tracked.record), date, { communityDecayCheckEnabled: true });
  if (!state) return null;
  const location = eciToGeodetic(state.position, siderealTime);
  return {
    noradId: Number(tracked.record.NORAD_CAT_ID),
    kind: tracked.kind,
    latitude: degreesLat(location.latitude),
    longitude: degreesLong(location.longitude),
    altitude: location.height,
  };
}
