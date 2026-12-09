import type { Ref } from 'react';
import type { ViewStyle } from 'react-native';

import type { Coordinates, FlightRoute, GroundPoint, ObjectKind } from '@/types';

import type { MapStyle } from './globe-html';

export type GlobeObject = GroundPoint & {
  id: string;
  kind: ObjectKind;
  name: string;
  headingDeg?: number;
  /** Planes: used to make them move smoothly between two OpenSky updates (dead reckoning) */
  speedKmh?: number;
  updatedAt?: number;
  route?: FlightRoute;
};
export type GlobeTrack = { id: string; color: string; points: GroundPoint[] };

export type GlobeViewProps = {
  user: Coordinates | null;
  objects: GlobeObject[];
  tracks?: GlobeTrack[];
  focusId?: string;
  cameraHeightKm?: number;
  /** Increment to fly the camera back to the user / focused object */
  recenterKey?: number;
  onSelect?: (id: string) => void;
  mapStyle?: MapStyle;
  style?: ViewStyle;
  ref?: Ref<GlobeHandle>;
};

export type GlobeMessage = { type: 'ready' | 'select' | 'error'; id?: string; message?: string };

export type GlobeHandle = {
  /** factor > 1 zooms in, < 1 zooms out */
  zoom: (factor: number) => void;
  view: (heightKm: number) => void;
};
