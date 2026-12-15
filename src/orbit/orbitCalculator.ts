import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
  type EciVec3,
} from 'satellite.js';

import { noradIdOf, type TrackedObject, type TrackedObjectKind } from '@/data/trackedObject';

export type GeodeticPosition = {
  noradId: number;
  kind: TrackedObjectKind;
  latitude: number;
  longitude: number;
  altitude: number;
};

export type ObjectMotion = {
  altitude: number;
  speed: number;
};

const PATH_SAMPLES = 120;
const MINUTES_PER_DAY = 1440;
const MILLISECONDS_PER_MINUTE = 60_000;
const SECONDS_PER_HOUR = 3600;

export class OrbitCalculator {
  geodeticPositions(objects: TrackedObject[], date: Date): GeodeticPosition[] {
    const siderealTime = gstime(date);
    return objects.flatMap((tracked) => locateObject(tracked, date, siderealTime) ?? []);
  }

  orbitPath(tracked: TrackedObject, date: Date): GeodeticPosition[] {
    const siderealTime = gstime(date);
    return sampleDates(tracked, date).flatMap(
      (sample) => locateObject(tracked, sample, siderealTime) ?? [],
    );
  }

  objectMotion(tracked: TrackedObject, date: Date): ObjectMotion | null {
    const state = propagateObject(tracked, date);
    if (!state) return null;
    return {
      altitude: eciToGeodetic(state.position, gstime(date)).height,
      speed: vectorLength(state.velocity) * SECONDS_PER_HOUR,
    };
  }
}

function locateObject(tracked: TrackedObject, date: Date, siderealTime: number) {
  const state = propagateObject(tracked, date);
  if (!state) return null;
  const location = eciToGeodetic(state.position, siderealTime);
  return {
    noradId: noradIdOf(tracked),
    kind: tracked.kind,
    latitude: degreesLat(location.latitude),
    longitude: degreesLong(location.longitude),
    altitude: location.height,
  };
}

function propagateObject(tracked: TrackedObject, date: Date) {
  return propagate(json2satrec(tracked.record), date, { communityDecayCheckEnabled: true });
}

function sampleDates(tracked: TrackedObject, date: Date) {
  const periodMinutes = MINUTES_PER_DAY / Number(tracked.record.MEAN_MOTION);
  const stepMilliseconds = (periodMinutes * MILLISECONDS_PER_MINUTE) / PATH_SAMPLES;
  return [...Array(PATH_SAMPLES + 1).keys()].map(
    (step) => new Date(date.getTime() + step * stepMilliseconds),
  );
}

function vectorLength(vector: EciVec3<number>) {
  return Math.hypot(vector.x, vector.y, vector.z);
}
