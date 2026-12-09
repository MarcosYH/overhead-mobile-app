export type ObjectKind = 'iss' | 'aircraft' | 'satellite' | 'debris';
export type ToggleableKind = Exclude<ObjectKind, 'iss'>;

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
  label: string;
  source: 'gps' | 'manual';
};

export type SkyObject = {
  id: string;
  kind: ObjectKind;
  name: string;
  latitude: number;
  longitude: number;
  altitudeKm: number;
  speedKmh: number;
  groundDistanceKm: number;
  /** Angle above the user's horizon (negative = below the horizon) */
  elevationDeg: number;
  /** Direction from the user, 0 = north, 90 = east */
  azimuthDeg: number;
  country?: string;
  headingDeg?: number;
  noradId?: number;
  intlDesignator?: string;
  group?: string;
  callsign?: string;
  route?: FlightRoute;
  onGround?: boolean;
  /** When the position was measured/computed (ms) */
  updatedAt: number;
};

export type GroundPoint = Coordinates & { altitudeKm: number };

export type Pass = {
  start: Date;
  end: Date;
  maxElevationDeg: number;
  maxAt: Date;
  startAzimuthDeg: number;
  endAzimuthDeg: number;
};

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';
