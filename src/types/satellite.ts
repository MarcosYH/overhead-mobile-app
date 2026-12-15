import type { OMMJsonObject } from 'satellite.js';

export type Satellite = OMMJsonObject & { NORAD_CAT_ID: number };

export type SatelliteGroup = 'STATIONS' | 'VISUAL' | 'IRIDIUM-33-DEBRIS';

export type SatelliteKind = 'station' | 'satellite' | 'debris';

export type SatellitePass = {
  satellite: Satellite;
  kind: SatelliteKind;
  prediction: SatellitePrediction;
};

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

export type SatelliteZone = 'all' | 'nearby' | 'lowOrbit';

export type KindFilter = SatelliteKind | 'all';

export type SatelliteFilters = {
  kind: KindFilter;
  zone: SatelliteZone;
};
