export type TrackedObjectKind = 'plane' | 'satellite' | 'debris';

export type TrackedObject = {
  identifier: string;
  kind: TrackedObjectKind;
  name: string;
  position: GeoPosition;
  speed: number;
  company?: string;
  departure?: string;
  destination?: string;
};

type GeoPosition = {
  latitude: number;
  longitude: number;
  altitude: number;
};
