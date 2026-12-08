import type { Coordinates } from '@/types/sky';

export const EARTH_RADIUS_KM = 6371;
export const GEO_ALTITUDE_KM = 35786;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** Great-circle distance between two points on the ground (haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Initial bearing from `a` to `b`, 0 = north, clockwise. */
export function bearingDeg(a: Coordinates, b: Coordinates): number {
  const φ1 = toRad(a.latitude);
  const φ2 = toRad(b.latitude);
  const Δλ = toRad(b.longitude - a.longitude);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return normalizeDeg(toDeg(Math.atan2(y, x)));
}

/**
 * Angle of an object above the horizon, from its ground distance and altitude.
 * Accounts for the Earth's curvature (good enough for planes up to a few hundred km).
 */
export function elevationDeg(groundDistance: number, altitudeKm: number): number {
  const central = groundDistance / EARTH_RADIUS_KM;
  const r = EARTH_RADIUS_KM + altitudeKm;
  const x = r * Math.cos(central) - EARTH_RADIUS_KM;
  const y = r * Math.sin(central);
  return toDeg(Math.atan2(x, y));
}

/** Bounding box of roughly `radiusKm` around a point (used for the OpenSky query). */
export function boundingBox(center: Coordinates, radiusKm: number) {
  const dLat = radiusKm / 111.32;
  const dLon = radiusKm / (111.32 * Math.max(0.1, Math.cos(toRad(center.latitude))));
  return {
    lamin: Math.max(-90, center.latitude - dLat),
    lamax: Math.min(90, center.latitude + dLat),
    lomin: Math.max(-180, center.longitude - dLon),
    lomax: Math.min(180, center.longitude + dLon),
  };
}

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Signed smallest difference `to - from`, in ]-180, 180]. */
export function angleDiff(from: number, to: number): number {
  const d = normalizeDeg(to - from);
  return d > 180 ? d - 360 : d;
}

const CARDINALS = [
  'le nord',
  'le nord-est',
  "l'est",
  'le sud-est',
  'le sud',
  'le sud-ouest',
  "l'ouest",
  'le nord-ouest',
];
const CARDINALS_SHORT = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

/** 315 → "le nord-ouest" */
export function cardinalName(azimuth: number): string {
  return CARDINALS[Math.round(normalizeDeg(azimuth) / 45) % 8];
}

/** 315 → "NO" */
export function cardinalShort(azimuth: number): string {
  return CARDINALS_SHORT[Math.round(normalizeDeg(azimuth) / 45) % 8];
}

/** 43.12, 5.93 → "43,1° N · 5,9° E" */
export function formatCoordinates({ latitude, longitude }: Coordinates): string {
  const lat = `${Math.abs(latitude).toFixed(1).replace('.', ',')}° ${latitude >= 0 ? 'N' : 'S'}`;
  const lon = `${Math.abs(longitude).toFixed(1).replace('.', ',')}° ${longitude >= 0 ? 'E' : 'O'}`;
  return `${lat} · ${lon}`;
}
