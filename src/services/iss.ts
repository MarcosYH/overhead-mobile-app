import type { GroundPoint } from '@/types/sky';

import { fetchJson } from './http';

export const ISS_NORAD_ID = 25544;
const ISS_URL = `https://api.wheretheiss.at/v1/satellites/${ISS_NORAD_ID}`;

export type IssPosition = GroundPoint & {
  speedKmh: number;
  /** "daylight" or "eclipsed" */
  visibility: string;
  updatedAt: number;
};

type WhereTheIssResponse = {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: string;
  timestamp: number;
};

/** Real-time ISS position (limit: about 1 request per second). */
export async function fetchIssPosition(): Promise<IssPosition> {
  const data = await fetchJson<WhereTheIssResponse>(ISS_URL, {}, 10_000);
  return {
    latitude: data.latitude,
    longitude: data.longitude,
    altitudeKm: data.altitude,
    speedKmh: data.velocity,
    visibility: data.visibility,
    updatedAt: data.timestamp * 1000,
  };
}
