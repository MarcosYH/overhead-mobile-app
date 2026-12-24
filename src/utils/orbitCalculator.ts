import {
  degreesLat,
  degreesLong,
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
  type EciVec3,
  type GeodeticLocation,
  type OMMJsonObject,
  type PropagateOptions,
  type SatRec,
} from 'satellite.js';

import { noradIdOf, type TrackedObject, type TrackedObjectCategory } from '@/utils/trackedObjects';

export type GeodeticPosition = {
  noradId: number;
  category: TrackedObjectCategory;
  latitude: number;
  longitude: number;
  altitude: number;
};

export type TimedPosition = {
  date: Date;
  latitude: number;
  longitude: number;
  altitude: number;
};

export type Observer = {
  latitude: number;
  longitude: number;
};

export type ObjectMotion = {
  altitude: number;
  speed: number;
};

const LOW_ORBIT_CEILING = 2000;
const PATH_SAMPLES = 120;
const WINDOW_SAMPLES_PER_ORBIT = 16;
const MINUTES_PER_DAY = 1440;
const MILLISECONDS_PER_MINUTE = 60_000;
const SECONDS_PER_HOUR = 3600;
const PROPAGATION_OPTIONS: PropagateOptions = { communityDecayCheckEnabled: true };
const satrecCache = new WeakMap<OMMJsonObject, SatRec>();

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

  sampleWindow(tracked: TrackedObject, start: Date, durationMs: number): TimedPosition[] {
    const stepMilliseconds = orbitPeriod(tracked) / WINDOW_SAMPLES_PER_ORBIT;
    const lastIndex = Math.floor(durationMs / stepMilliseconds) + 1;
    const startTime = start.getTime();
    const samples: TimedPosition[] = [];
    for (let index = 0; index <= lastIndex; index++) {
      const sample = timedPosition(tracked, new Date(startTime + index * stepMilliseconds));
      if (!sample) return [];
      samples.push(sample);
    }
    return samples;
  }

  objectMotion(tracked: TrackedObject, date: Date): ObjectMotion | null {
    const state = propagateObject(tracked, date);
    if (!state) return null;
    return {
      altitude: eciToGeodetic(state.position, gstime(date)).height,
      speed: vectorLength(state.velocity) * SECONDS_PER_HOUR,
    };
  }

  lowOrbitObjects(objects: TrackedObject[], date: Date): TrackedObject[] {
    const siderealTime = gstime(date);
    return objects.filter((tracked) => isUnderCeiling(tracked, date, siderealTime));
  }

  overheadObjects(objects: TrackedObject[], observer: Observer, date: Date): TrackedObject[] {
    const siderealTime = gstime(date);
    const site: GeodeticLocation = {
      latitude: degreesToRadians(observer.latitude),
      longitude: degreesToRadians(observer.longitude),
      height: 0,
    };
    return objects.filter((tracked) => isAboveHorizon(tracked, date, siderealTime, site));
  }
}

function locateObject(tracked: TrackedObject, date: Date, siderealTime: number) {
  const state = propagateObject(tracked, date);
  if (!state) return null;
  const location = eciToGeodetic(state.position, siderealTime);
  return {
    noradId: noradIdOf(tracked),
    category: tracked.category,
    latitude: degreesLat(location.latitude),
    longitude: degreesLong(location.longitude),
    altitude: location.height,
  };
}

function timedPosition(tracked: TrackedObject, date: Date) {
  const state = propagateObject(tracked, date);
  if (!state) return null;
  const location = eciToGeodetic(state.position, gstime(date));
  return {
    date,
    latitude: degreesLat(location.latitude),
    longitude: degreesLong(location.longitude),
    altitude: location.height,
  };
}

function isUnderCeiling(tracked: TrackedObject, date: Date, siderealTime: number) {
  const state = propagateObject(tracked, date);
  return !!state && eciToGeodetic(state.position, siderealTime).height < LOW_ORBIT_CEILING;
}

function isAboveHorizon(
  tracked: TrackedObject,
  date: Date,
  siderealTime: number,
  site: GeodeticLocation,
) {
  const state = propagateObject(tracked, date);
  return !!state && ecfToLookAngles(site, eciToEcf(state.position, siderealTime)).elevation > 0;
}

function propagateObject(tracked: TrackedObject, date: Date) {
  const satrec = satrecCache.get(tracked.record) ?? json2satrec(tracked.record);
  satrecCache.set(tracked.record, satrec);
  return propagate(satrec, date, PROPAGATION_OPTIONS);
}

function sampleDates(tracked: TrackedObject, date: Date) {
  const stepMilliseconds = orbitPeriod(tracked) / PATH_SAMPLES;
  return [...Array(PATH_SAMPLES + 1).keys()].map(
    (step) => new Date(date.getTime() + step * stepMilliseconds),
  );
}

function orbitPeriod(tracked: TrackedObject) {
  return (MINUTES_PER_DAY / Number(tracked.record.MEAN_MOTION)) * MILLISECONDS_PER_MINUTE;
}

function vectorLength(vector: EciVec3<number>) {
  return Math.hypot(vector.x, vector.y, vector.z);
}
