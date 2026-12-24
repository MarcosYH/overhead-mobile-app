import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type SatelliteGroup = 'STATIONS' | 'VISUAL' | 'IRIDIUM-33-DEBRIS';

export type SatelliteCategory = 'station' | 'satellite' | 'debris';

export const SATELLITE_CATEGORIES = [
  { category: 'station', group: 'STATIONS', label: 'Stations', single: 'Station spatiale', color: 'categoryStation' },
  { category: 'satellite', group: 'VISUAL', label: 'Satellites', single: 'Satellite', color: 'categorySatellite' },
  { category: 'debris', group: 'IRIDIUM-33-DEBRIS', label: 'Débris', single: 'Débris', color: 'categoryDebris' },
] as const satisfies readonly { category: SatelliteCategory; group: SatelliteGroup; label: string; single: string; color: ThemeColor }[];

export function categoryInfo(category: SatelliteCategory) {
  return SATELLITE_CATEGORIES.find((info) => info.category === category) ?? SATELLITE_CATEGORIES[0];
}
