import {
  degreesLat,
  degreesLong,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  geodeticToEcf,
  gstime,
  json2satrec,
  propagate,
  type OMMJsonObject,
  type SatRec,
} from 'satellite.js';

import type { Coordinates, GroundPoint, Pass } from '@/types/sky';

const DEG = 180 / Math.PI;
const RAD = Math.PI / 180;

export type OrbitRecord = {
  omm: OMMJsonObject;
  satrec: SatRec;
};

export type OrbitState = GroundPoint & {
  speedKmh: number;
};

export type LookAngles = {
  azimuthDeg: number;
  elevationDeg: number;
  rangeKm: number;
};

/** Parses a CelesTrak OMM JSON record. Returns null for records satellite.js rejects. */
export function toOrbitRecord(omm: OMMJsonObject): OrbitRecord | null {
  try {
    const satrec = json2satrec(omm);
    if (satrec.error) return null;
    return { omm, satrec };
  } catch {
    return null;
  }
}

/** Position of a satellite above the Earth at a given date (SGP4 propagation). */
export function positionAt(satrec: SatRec, date: Date): OrbitState | null {
  const pv = propagate(satrec, date);
  if (!pv) return null;
  const { position, velocity } = pv;
  const geo = eciToGeodetic(position, gstime(date));
  const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2 + velocity.z ** 2);
  if (!Number.isFinite(geo.height)) return null;
  return {
    latitude: degreesLat(geo.latitude),
    longitude: degreesLong(geo.longitude),
    altitudeKm: geo.height,
    speedKmh: speed * 3600,
  };
}

/** Where to look from `observer` to see a satellite at `date`. */
export function lookAnglesAt(satrec: SatRec, observer: Coordinates, date: Date): LookAngles | null {
  const pv = propagate(satrec, date);
  if (!pv) return null;
  const ecf = eciToEcf(pv.position, gstime(date));
  const look = ecfToLookAngles(toObserver(observer), ecf);
  return {
    azimuthDeg: look.azimuth * DEG,
    elevationDeg: look.elevation * DEG,
    rangeKm: look.rangeSat,
  };
}

/** Same as `lookAnglesAt`, for an object whose position is already known (ISS from wheretheiss.at). */
export function lookAnglesTo(target: GroundPoint, observer: Coordinates): LookAngles {
  const ecf = geodeticToEcf({
    latitude: target.latitude * RAD,
    longitude: target.longitude * RAD,
    height: target.altitudeKm,
  });
  const look = ecfToLookAngles(toObserver(observer), ecf);
  return {
    azimuthDeg: look.azimuth * DEG,
    elevationDeg: look.elevation * DEG,
    rangeKm: look.rangeSat,
  };
}

/** Points along the orbit, from `minutesBefore` to `minutesAfter` around now. */
export function groundTrack(
  satrec: SatRec,
  minutesBefore: number,
  minutesAfter: number,
  stepMinutes = 1,
  now = new Date(),
): GroundPoint[] {
  const points: GroundPoint[] = [];
  for (let m = -minutesBefore; m <= minutesAfter; m += stepMinutes) {
    const state = positionAt(satrec, new Date(now.getTime() + m * 60000));
    if (state) {
      points.push({
        latitude: state.latitude,
        longitude: state.longitude,
        altitudeKm: state.altitudeKm,
      });
    }
  }
  return points;
}

/** Orbital period in minutes (from the mean motion, in revolutions per day). */
export function orbitalPeriodMinutes(omm: OMMJsonObject): number {
  const meanMotion = Number(omm.MEAN_MOTION);
  return meanMotion > 0 ? 1440 / meanMotion : 90;
}

type PassOptions = {
  from?: Date;
  hours?: number;
  /** Minimum height above the horizon for the pass to count */
  minElevationDeg?: number;
  maxPasses?: number;
};

/**
 * Next passes of a satellite above the observer's horizon.
 * Coarse 30 s scan, then each rise/set is refined to the second.
 */
export function computePasses(
  satrec: SatRec,
  observer: Coordinates,
  { from = new Date(), hours = 48, minElevationDeg = 10, maxPasses = 5 }: PassOptions = {},
): Pass[] {
  const step = 30_000;
  const endTime = from.getTime() + hours * 3600_000;
  const elevationAt = (t: number) => lookAnglesAt(satrec, observer, new Date(t))?.elevationDeg ?? -90;

  // Finds the exact moment the elevation crosses the threshold between t0 (below) and t1 (above), or the reverse.
  const refine = (t0: number, t1: number, rising: boolean) => {
    let lo = t0;
    let hi = t1;
    while (hi - lo > 1000) {
      const mid = (lo + hi) / 2;
      const above = elevationAt(mid) >= minElevationDeg;
      if (above === rising) hi = mid;
      else lo = mid;
    }
    return rising ? hi : lo;
  };

  const passes: Pass[] = [];
  let previousTime = from.getTime();
  let previousAbove = elevationAt(previousTime) >= minElevationDeg;
  let current: { start: number; maxElevation: number; maxAt: number } | null = previousAbove
    ? { start: previousTime, maxElevation: elevationAt(previousTime), maxAt: previousTime }
    : null;

  for (let t = previousTime + step; t <= endTime && passes.length < maxPasses; t += step) {
    const elevation = elevationAt(t);
    const above = elevation >= minElevationDeg;

    if (above && !previousAbove) {
      const start = refine(previousTime, t, true);
      current = { start, maxElevation: elevation, maxAt: t };
    } else if (above && current && elevation > current.maxElevation) {
      current.maxElevation = elevation;
      current.maxAt = t;
    } else if (!above && previousAbove && current) {
      const end = refine(previousTime, t, false);
      passes.push(toPass(satrec, observer, current, end));
      current = null;
    }

    previousTime = t;
    previousAbove = above;
  }

  return passes;
}

function toPass(
  satrec: SatRec,
  observer: Coordinates,
  pass: { start: number; maxElevation: number; maxAt: number },
  end: number,
): Pass {
  const startLook = lookAnglesAt(satrec, observer, new Date(pass.start));
  const endLook = lookAnglesAt(satrec, observer, new Date(end));
  return {
    start: new Date(pass.start),
    end: new Date(end),
    maxElevationDeg: pass.maxElevation,
    maxAt: new Date(pass.maxAt),
    startAzimuthDeg: startLook?.azimuthDeg ?? 0,
    endAzimuthDeg: endLook?.azimuthDeg ?? 0,
  };
}

export type SkySnapshotEntry<T> = {
  item: T;
  state: OrbitState;
  look: LookAngles;
};

/**
 * Propagates every orbit at `date` and keeps those above `minElevationDeg` for the observer.
 * One GMST per call and one SGP4 per object: this is what runs every few seconds.
 */
export function visibleFrom<T extends { satrec: SatRec }>(
  items: T[],
  observer: Coordinates,
  date: Date,
  minElevationDeg: number,
): SkySnapshotEntry<T>[] {
  const gmst = gstime(date);
  const observerRad = toObserver(observer);
  const result: SkySnapshotEntry<T>[] = [];

  for (const item of items) {
    const pv = propagate(item.satrec, date);
    if (!pv) continue;
    const look = ecfToLookAngles(observerRad, eciToEcf(pv.position, gmst));
    const elevation = look.elevation * DEG;
    if (elevation < minElevationDeg || !Number.isFinite(elevation)) continue;

    const geo = eciToGeodetic(pv.position, gmst);
    const { x, y, z } = pv.velocity;
    result.push({
      item,
      state: {
        latitude: degreesLat(geo.latitude),
        longitude: degreesLong(geo.longitude),
        altitudeKm: geo.height,
        speedKmh: Math.sqrt(x * x + y * y + z * z) * 3600,
      },
      look: { azimuthDeg: look.azimuth * DEG, elevationDeg: elevation, rangeKm: look.rangeSat },
    });
  }
  return result;
}

function toObserver({ latitude, longitude }: Coordinates) {
  return { latitude: latitude * RAD, longitude: longitude * RAD, height: 0 };
}

/** "1998-067A" → 1998 */
export function launchYear(intlDesignator?: string): number | undefined {
  const year = Number(intlDesignator?.slice(0, 4));
  return Number.isFinite(year) && year > 1950 ? year : undefined;
}
