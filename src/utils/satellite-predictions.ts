import {
  degreesToRadians,
  ecfToLookAngles,
  eciToEcf,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
  radiansToDegrees,
} from 'satellite.js';

import type { Satellite } from '@/services/celestrak.service';

export type ObserverLocation = {
  latitude: number;
  longitude: number;
  altitudeMeters?: number | null;
};

export type SatellitePrediction = {
  altitudeKm: number | null;
  nextPassAt: number | null;
  error?: string;
};

const PASS_ELEVATION_DEGREES = 10;
const SEARCH_INTERVAL_MS = 60 * 1000;
const SEARCH_DURATION_MS = 24 * 60 * 60 * 1000;

export function predictSatellite(
  satellite: Satellite,
  location: ObserverLocation,
  timestamp: number,
): SatellitePrediction {
  const satrec = json2satrec(satellite);
  const observer = {
    longitude: degreesToRadians(location.longitude),
    latitude: degreesToRadians(location.latitude),
    height: (location.altitudeMeters ?? 0) / 1000,
  };
  const currentDate = new Date(timestamp);
  const currentState = propagate(satrec, currentDate);

  if (!currentState?.position) {
    throw new Error(`Impossible de propager l’orbite de ${satellite.OBJECT_NAME}.`);
  }

  const currentGmst = gstime(currentDate);
  const altitudeKm = eciToGeodetic(
    currentState.position,
    currentGmst,
  ).height;
  const currentElevation = radiansToDegrees(
    ecfToLookAngles(
      observer,
      eciToEcf(currentState.position, currentGmst),
    ).elevation,
  );
  const nextPassAt = findNextPass(
    satrec,
    observer,
    timestamp,
    currentElevation,
  );

  return { altitudeKm, nextPassAt };
}

function findNextPass(
  satrec: ReturnType<typeof json2satrec>,
  observer: { longitude: number; latitude: number; height: number },
  startAt: number,
  startingElevation: number,
) {
  let previousElevation = startingElevation;
  let previousTime = startAt;
  let hasSetBelowLimit = startingElevation < PASS_ELEVATION_DEGREES;

  for (
    let currentTime = startAt + SEARCH_INTERVAL_MS;
    currentTime <= startAt + SEARCH_DURATION_MS;
    currentTime += SEARCH_INTERVAL_MS
  ) {
    const date = new Date(currentTime);
    const state = propagate(satrec, date);
    if (!state?.position) {
      throw new Error('Impossible de calculer le prochain passage du satellite.');
    }

    const gmst = gstime(date);
    const elevation = radiansToDegrees(
      ecfToLookAngles(observer, eciToEcf(state.position, gmst)).elevation,
    );

    if (!hasSetBelowLimit && elevation < PASS_ELEVATION_DEGREES) {
      hasSetBelowLimit = true;
    } else if (
      hasSetBelowLimit &&
      previousElevation < PASS_ELEVATION_DEGREES &&
      elevation >= PASS_ELEVATION_DEGREES
    ) {
      const progress =
        (PASS_ELEVATION_DEGREES - previousElevation) /
        (elevation - previousElevation);
      return previousTime + progress * SEARCH_INTERVAL_MS;
    }

    previousElevation = elevation;
    previousTime = currentTime;
  }

  return null;
}
