import type { Airport, FlightRoute, SkyObject } from '@/types/sky';
import { angleDiff, bearingDeg, distanceKm } from '@/utils/geo';

import { fetchJson, HttpError } from './http';

/**
 * Flight routes from adsbdb.com (free, no key): OpenSky only gives positions, not destinations.
 * Routes come from a community database keyed by callsign, so they can be missing or outdated:
 * see `isPlausibleRoute` before drawing one.
 */
const API_URL = 'https://api.adsbdb.com/v0/callsign/';

type AdsbdbAirport = {
  iata_code?: string | null;
  icao_code: string;
  name: string;
  municipality?: string | null;
  latitude: number;
  longitude: number;
};

type AdsbdbResponse = {
  response:
    | {
        flightroute?: {
          airline?: { name?: string } | null;
          origin: AdsbdbAirport;
          destination: AdsbdbAirport;
        };
      }
    | string;
};

function toAirport(airport: AdsbdbAirport): Airport {
  return {
    code: airport.iata_code || airport.icao_code,
    name: airport.name,
    city: airport.municipality || airport.name,
    latitude: airport.latitude,
    longitude: airport.longitude,
  };
}

// Callsign → route (null = unknown). Routes do not change during a flight: cached for the session.
const cache = new Map<string, FlightRoute | null>();
const pending = new Map<string, Promise<FlightRoute | null>>();

export function cachedRoute(callsign: string): FlightRoute | null | undefined {
  return cache.get(callsign);
}

export async function fetchRoute(callsign: string): Promise<FlightRoute | null> {
  if (cache.has(callsign)) return cache.get(callsign) ?? null;
  const inFlight = pending.get(callsign);
  if (inFlight) return inFlight;

  const request = (async () => {
    try {
      const data = await fetchJson<AdsbdbResponse>(`${API_URL}${encodeURIComponent(callsign)}`, {}, 10_000);
      const route = typeof data.response === 'object' ? data.response.flightroute : undefined;
      const result = route
        ? {
            airline: route.airline?.name ?? undefined,
            origin: toAirport(route.origin),
            destination: toAirport(route.destination),
          }
        : null;
      cache.set(callsign, result);
      return result;
    } catch (error) {
      // 404 = unknown callsign: remember it. Network errors: try again later.
      if (error instanceof HttpError && error.status === 404) cache.set(callsign, null);
      return null;
    } finally {
      pending.delete(callsign);
    }
  })();
  pending.set(callsign, request);
  return request;
}

/**
 * The database can be wrong (callsign reused for another route): only keep a route when the
 * destination is ahead of the plane and not already reached.
 */
export function isPlausibleRoute(plane: SkyObject, route: FlightRoute): boolean {
  if (plane.headingDeg === undefined) return false;
  if (distanceKm(plane, route.destination) < 15) return false;
  return Math.abs(angleDiff(plane.headingDeg, bearingDeg(plane, route.destination))) < 100;
}
