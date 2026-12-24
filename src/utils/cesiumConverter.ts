import { Cartesian3, Color, type PointPrimitive } from 'cesium';

import { Colors } from '@/designSystem/abstracts/colors';
import type { GeodeticPosition, TimedPosition } from '@/utils/orbitCalculator';
import { CategoryTones, type TrackedObjectCategory } from '@/utils/trackedObjects';

export type MovingDot = {
  noradId: number;
  point: PointPrimitive;
  stepMs: number;
  startMs: number;
  positions: Cartesian3[];
};

export type CesiumLine = {
  positions: Cartesian3[];
  color: Color;
};

const METERS_PER_KILOMETER = 1000;

export class CesiumConverter {
  dotPositions(samples: TimedPosition[]): Cartesian3[] {
    return samples.map(toCartesian);
  }

  orbitLine(category: TrackedObjectCategory, path: GeodeticPosition[]): CesiumLine {
    return { positions: path.map(toCartesian), color: this.categoryColor(category) };
  }

  categoryColor(category: TrackedObjectCategory): Color {
    return Color.fromCssColorString(Colors[CategoryTones[category]]);
  }
}

function toCartesian(position: GeodeticPosition | TimedPosition) {
  return Cartesian3.fromDegrees(
    position.longitude,
    position.latitude,
    position.altitude * METERS_PER_KILOMETER,
  );
}
