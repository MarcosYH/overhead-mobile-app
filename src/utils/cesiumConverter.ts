import { Cartesian3, Color } from 'cesium';

import { CategoryTones, type TrackedObjectCategory } from '@/services/globeObjects.service';
import { Colors } from '@/designSystem/abstracts/colors';
import type { GeodeticPosition } from '@/utils/orbitCalculator';

export type CesiumMarker = {
  id: number;
  position: Cartesian3;
  image: string;
};

export type CesiumLine = {
  positions: Cartesian3[];
  color: Color;
};

const METERS_PER_KILOMETER = 1000;

const MARKERS_URL = `${process.env.EXPO_BASE_URL}markers/`;

export class CesiumConverter {
  markerBatch(positions: GeodeticPosition[]): CesiumMarker[] {
    return positions.map((geodetic) => ({
      id: geodetic.noradId,
      position: toCartesian(geodetic),
      image: `${MARKERS_URL}${geodetic.category}.svg`,
    }));
  }

  orbitLine(category: TrackedObjectCategory, path: GeodeticPosition[]): CesiumLine {
    return { positions: path.map(toCartesian), color: categoryColor(category) };
  }
}

function toCartesian(geodetic: GeodeticPosition) {
  return Cartesian3.fromDegrees(
    geodetic.longitude,
    geodetic.latitude,
    geodetic.altitude * METERS_PER_KILOMETER,
  );
}

function categoryColor(category: TrackedObjectCategory) {
  return Color.fromCssColorString(Colors[CategoryTones[category]]);
}
