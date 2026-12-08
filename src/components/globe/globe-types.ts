import type { Ref } from 'react';
import type { ViewStyle } from 'react-native';

import type { Coordinates, FlightRoute, GroundPoint, ObjectKind } from '@/types/sky';

export type GlobeObject = GroundPoint & {
  id: string;
  kind: ObjectKind;
  name: string;
  /** Planes: the icon is rotated to follow the heading */
  headingDeg?: number;
  /** Planes: used to make them move smoothly between two OpenSky updates (dead reckoning) */
  speedKmh?: number;
  /** When the position was measured (ms) */
  updatedAt?: number;
  /** Planes: a line is drawn to the arrival airport (and from the departure one when focused) */
  route?: FlightRoute;
};
export type GlobeTrack = { id: string; color: string; points: GroundPoint[] };

export type GlobeViewProps = {
  user: Coordinates | null;
  objects: GlobeObject[];
  tracks?: GlobeTrack[];
  /** Object to highlight and centre the camera on */
  focusId?: string;
  /** Camera altitude when centring (km) */
  cameraHeightKm?: number;
  /** Increment to fly the camera back to the user / focused object */
  recenterKey?: number;
  onSelect?: (id: string) => void;
  /** Shows the + / − buttons (default: true) */
  showZoomControls?: boolean;
  style?: ViewStyle;
  ref?: Ref<GlobeHandle>;
};

export type GlobeMessage = { type: 'ready' | 'select' | 'error'; id?: string; message?: string };

/** Imperative API of the globe (zoom buttons, view presets). */
export type GlobeHandle = {
  /** factor > 1 zooms in, < 1 zooms out */
  zoom: (factor: number) => void;
  /** Centre on the user (or the focused object) from `heightKm` */
  view: (heightKm: number) => void;
};
