import type { Coordinates, SkyObject } from '@/types/sky';
import { bearingDeg, boundingBox, distanceKm, elevationDeg } from '@/utils/geo';

import { fetchJson } from './http';

const API_URL = 'https://opensky-network.org/api/states/all';
const TOKEN_URL =
  'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token';

/** Planes are searched in a ~200 km zone around the user (keeps the credit cost low). */
export const AIRCRAFT_RADIUS_KM = 200;

// Credentials come from .env (never committed). Without them, OpenSky works anonymously (400 credits/day).
const CLIENT_ID = process.env.EXPO_PUBLIC_OPENSKY_CLIENT_ID;
const CLIENT_SECRET = process.env.EXPO_PUBLIC_OPENSKY_CLIENT_SECRET;

let token: { value: string; expiresAt: number } | null = null;

/** OAuth2 client credentials flow (mandatory for OpenSky accounts created since March 2025). */
async function getToken(): Promise<string | null> {
  if (!CLIENT_ID || !CLIENT_SECRET) return null;
  if (token && token.expiresAt > Date.now() + 30_000) return token.value;

  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  }).toString();

  const result = await fetchJson<{ access_token: string; expires_in: number }>(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  token = { value: result.access_token, expiresAt: Date.now() + result.expires_in * 1000 };
  return token.value;
}

/** One state vector, see https://openskynetwork.github.io/opensky-api/rest.html#all-state-vectors */
type StateVector = [
  icao24: string,
  callsign: string | null,
  originCountry: string,
  timePosition: number | null,
  lastContact: number,
  longitude: number | null,
  latitude: number | null,
  baroAltitude: number | null,
  onGround: boolean,
  velocity: number | null,
  trueTrack: number | null,
  verticalRate: number | null,
  sensors: number[] | null,
  geoAltitude: number | null,
  ...rest: unknown[],
];

type StatesResponse = { time: number; states: StateVector[] | null };

export async function fetchAircraft(center: Coordinates): Promise<SkyObject[]> {
  const box = boundingBox(center, AIRCRAFT_RADIUS_KM);
  const query = new URLSearchParams({
    lamin: box.lamin.toFixed(3),
    lomin: box.lomin.toFixed(3),
    lamax: box.lamax.toFixed(3),
    lomax: box.lomax.toFixed(3),
  });

  const accessToken = await getToken().catch(() => null);
  const data = await fetchJson<StatesResponse>(`${API_URL}?${query}`, {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });

  const planes: SkyObject[] = [];
  for (const state of data.states ?? []) {
    const [icao24, callsign, country, timePosition, lastContact, lon, lat, baro, onGround, velocity, track] =
      state;
    const geoAltitude = state[13];
    if (lat == null || lon == null || onGround) continue;

    const position = { latitude: lat, longitude: lon };
    const altitudeKm = (geoAltitude ?? baro ?? 0) / 1000;
    const groundDistanceKm = distanceKm(center, position);
    if (groundDistanceKm > AIRCRAFT_RADIUS_KM) continue;

    const name = callsign?.trim() || icao24.toUpperCase();
    planes.push({
      id: `aircraft-${icao24}`,
      kind: 'aircraft',
      name,
      callsign: callsign?.trim() || undefined,
      country,
      latitude: lat,
      longitude: lon,
      altitudeKm,
      speedKmh: (velocity ?? 0) * 3.6,
      headingDeg: track ?? undefined,
      groundDistanceKm,
      elevationDeg: elevationDeg(groundDistanceKm, altitudeKm),
      azimuthDeg: bearingDeg(center, position),
      onGround,
      updatedAt: (timePosition ?? lastContact) * 1000,
    });
  }
  return planes;
}
