import { Cartesian3, Color } from 'cesium';

import { KindTones, type TrackedObjectKind } from '@/data/trackedObject';
import { Colors } from '@/designSystem/abstracts/colors';
import type { GeodeticPosition } from '@/orbit/orbitCalculator';

export type CesiumPoint = {
  id: number;
  position: Cartesian3;
  color: Color;
};

const METERS_PER_KILOMETER = 1000;

export class CesiumConverter {
  pointBatch(positions: GeodeticPosition[]): CesiumPoint[] {
    return positions.map((geodetic) => ({
      id: geodetic.noradId,
      position: toCartesian(geodetic),
      color: kindColor(geodetic.kind),
    }));
  }
}

function toCartesian(geodetic: GeodeticPosition) {
  return Cartesian3.fromDegrees(
    geodetic.longitude,
    geodetic.latitude,
    geodetic.altitude * METERS_PER_KILOMETER,
  );
}

function kindColor(kind: TrackedObjectKind) {
  return Color.fromCssColorString(Colors[KindTones[kind]]);
}
