import type { Coordinates, SkyObject } from '@/types';

import { bearingDeg, elevationDeg } from './geo';

const KM_PER_DEG_LAT = 110.57;
const KM_PER_DEG_LON_EQUATOR = 111.32;

export type Approach = {
  inSeconds: number;
  distanceKm: number;
  azimuthDeg: number;
  elevationDeg: number;
};

/**
 * Closest approach of a plane to the user within `horizonSeconds`, assuming it keeps its
 * heading and speed (straight line on a local flat projection: fine for a few minutes / ~50 km).
 */
export function closestApproach(
  plane: SkyObject,
  user: Coordinates,
  horizonSeconds: number,
): Approach | null {
  if (plane.headingDeg === undefined || plane.speedKmh <= 0) return null;

  const kmPerDegLon = KM_PER_DEG_LON_EQUATOR * Math.cos((user.latitude * Math.PI) / 180);
  // Plane position relative to the user (km, x = east, y = north).
  const x = (plane.longitude - user.longitude) * kmPerDegLon;
  const y = (plane.latitude - user.latitude) * KM_PER_DEG_LAT;
  const heading = (plane.headingDeg * Math.PI) / 180;
  const speed = plane.speedKmh / 3600;
  const vx = speed * Math.sin(heading);
  const vy = speed * Math.cos(heading);

  // Time of the minimum of |p + v·t|, clamped to [0, horizon].
  const t = Math.min(horizonSeconds, Math.max(0, -(x * vx + y * vy) / (vx * vx + vy * vy)));
  const cx = x + vx * t;
  const cy = y + vy * t;
  const distanceKm = Math.sqrt(cx * cx + cy * cy);

  const closest = {
    latitude: user.latitude + cy / KM_PER_DEG_LAT,
    longitude: user.longitude + cx / kmPerDegLon,
  };
  return {
    inSeconds: t,
    distanceKm,
    azimuthDeg: bearingDeg(user, closest),
    elevationDeg: elevationDeg(distanceKm, plane.altitudeKm),
  };
}
