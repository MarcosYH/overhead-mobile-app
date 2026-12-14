import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
  radiansToDegrees,
  type SatRec,
} from 'satellite.js';

import type { Satellite } from '@/services/celestrak.service';

export type ObserverLocation = {
  latitude: number;
  longitude: number;
  altitudeMeters?: number | null;
};

export type SatellitePrediction = {
  altitudeKm: number | null;
  elevation: number | null;
  nextPassAt: number | null;
  error?: string;
};

export type SatellitePosition = {
  altitudeKm: number;
  speedKmS: number;
  latitude: number;
  longitude: number;
  elevation: number;
  azimuth: number;
};

export type SatellitePassWindow = {
  start: number;
  end: number;
  maxElevation: number;
};

export const PASS_ELEVATION_DEGREES = 10;

const SEARCH_INTERVAL_MS = 60 * 1000;
const SEARCH_DURATION_MS = 24 * 60 * 60 * 1000;
const PASS_STEP_MS = 10 * 1000;
const PASS_MAX_DURATION_MS = 60 * 60 * 1000;

type Observer = { longitude: number; latitude: number; height: number };

export function predictSatellite(satellite: Satellite, location: ObserverLocation, timestamp: number): SatellitePrediction {
  const satrec = json2satrec(satellite);
  const observer = toObserver(location);
  const { altitudeKm, elevation } = positionAt(satrec, observer, timestamp);
  const nextPassAt = findNextPass(satrec, observer, timestamp, elevation);
  return { altitudeKm, elevation, nextPassAt };
}

export function describePosition(satellite: Satellite, location: ObserverLocation, timestamp: number): SatellitePosition {
  return positionAt(json2satrec(satellite), toObserver(location), timestamp);
}

export function describePass(satellite: Satellite, location: ObserverLocation, startAt: number): SatellitePassWindow {
  const satrec = json2satrec(satellite);
  const observer = toObserver(location);
  let maxElevation = PASS_ELEVATION_DEGREES;
  let time = startAt;

  for (; time < startAt + PASS_MAX_DURATION_MS; time += PASS_STEP_MS) {
    const { elevation } = positionAt(satrec, observer, time);
    if (elevation < PASS_ELEVATION_DEGREES) break;
    maxElevation = Math.max(maxElevation, elevation);
  }

  return { start: startAt, end: time, maxElevation };
}

function positionAt(satrec: SatRec, observer: Observer, timestamp: number): SatellitePosition {
  const date = new Date(timestamp);
  const state = propagate(satrec, date);
  if (!state?.position || !state.velocity) {
    throw new Error('Impossible de propager l’orbite du satellite.');
  }

  const gmst = gstime(date);
  const geodetic = eciToGeodetic(state.position, gmst);
  const look = ecfToLookAngles(observer, eciToEcf(state.position, gmst));
  const { x, y, z } = state.velocity;

  return {
    altitudeKm: geodetic.height,
    speedKmS: Math.hypot(x, y, z),
    latitude: radiansToDegrees(geodetic.latitude),
    longitude: radiansToDegrees(geodetic.longitude),
    elevation: radiansToDegrees(look.elevation),
    azimuth: radiansToDegrees(look.azimuth),
  };
}

function findNextPass(satrec: SatRec, observer: Observer, startAt: number, startingElevation: number) {
  let previousElevation = startingElevation;
  let previousTime = startAt;
  let hasSetBelowLimit = startingElevation < PASS_ELEVATION_DEGREES;

  for (let time = startAt + SEARCH_INTERVAL_MS; time <= startAt + SEARCH_DURATION_MS; time += SEARCH_INTERVAL_MS) {
    const { elevation } = positionAt(satrec, observer, time);

    if (!hasSetBelowLimit && elevation < PASS_ELEVATION_DEGREES) {
      hasSetBelowLimit = true;
    } else if (hasSetBelowLimit && previousElevation < PASS_ELEVATION_DEGREES && elevation >= PASS_ELEVATION_DEGREES) {
      const progress = (PASS_ELEVATION_DEGREES - previousElevation) / (elevation - previousElevation);
      return previousTime + progress * SEARCH_INTERVAL_MS;
    }

    previousElevation = elevation;
    previousTime = time;
  }

  return null;
}

function toObserver(location: ObserverLocation): Observer {
  return {
    longitude: degreesToRadians(location.longitude),
    latitude: degreesToRadians(location.latitude),
    height: (location.altitudeMeters ?? 0) / 1000,
  };
}
