export type ObjectKind = 'iss' | 'aircraft' | 'satellite' | 'debris';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Airport = Coordinates & {
  /** IATA code when known ("CDG"), otherwise ICAO ("LFPG") */
  code: string;
  name: string;
  city: string;
};

export type FlightRoute = {
  airline?: string;
  origin: Airport;
  destination: Airport;
};

export type UserLocation = Coordinates & {
  /** Human readable place, e.g. "Toulon" */
  label: string;
  source: 'gps' | 'manual';
};

/** Anything that can be shown in the sky: plane, ISS, satellite or debris. */
export type SkyObject = {
  /** Stable id used in routes: `aircraft-3c6444`, `sat-25544`… */
  id: string;
  kind: ObjectKind;
  name: string;
  latitude: number;
  longitude: number;
  altitudeKm: number;
  /** Ground speed for planes, orbital speed for satellites */
  speedKmh: number;
  /** Distance from the user to the point on the ground below the object */
  groundDistanceKm: number;
  /** Angle above the user's horizon (negative = below the horizon) */
  elevationDeg: number;
  /** Direction from the user, 0 = north, 90 = east */
  azimuthDeg: number;
  /** Plane: origin country. Satellite: country/owner when known */
  country?: string;
  /** Plane heading in degrees */
  headingDeg?: number;
  /** Satellites only */
  noradId?: number;
  /** International designator, e.g. "1998-067A" (launch year inside) */
  intlDesignator?: string;
  /** CelesTrak group the satellite comes from */
  group?: string;
  /** Plane only */
  callsign?: string;
  /** Plane only: departure / arrival airports, when known and consistent with the heading */
  route?: FlightRoute;
  onGround?: boolean;
  /** When the position was measured/computed (ms) */
  updatedAt: number;
};

export type GroundPoint = Coordinates & { altitudeKm: number };

export type Pass = {
  start: Date;
  end: Date;
  /** Highest point of the pass */
  maxElevationDeg: number;
  maxAt: Date;
  startAzimuthDeg: number;
  endAzimuthDeg: number;
};

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';
