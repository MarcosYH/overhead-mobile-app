import type { ChipOption } from '@/designSystem/components/FilterChips/FilterChips';
import type { SatellitePass } from '@/context/satellitePasses';
import { PASS_ELEVATION_DEGREES } from '@/utils/satellite-predictions';
import { SATELLITE_CATEGORIES, type SatelliteCategory } from '@/utils/satelliteCategories';

export type SatelliteZone = 'all' | 'nearby' | 'lowOrbit';

export type CategoryFilter = SatelliteCategory | 'all';

export type SatelliteFilters = {
  category: CategoryFilter;
  zone: SatelliteZone;
};

export const SATELLITE_ZONES = [
  { value: 'all', label: 'Tout' },
  { value: 'nearby', label: 'Autour de moi' },
  { value: 'lowOrbit', label: 'Orbites basses' },
] as const satisfies readonly { value: SatelliteZone; label: string }[];

export const DEFAULT_FILTERS: SatelliteFilters = { category: 'all', zone: 'all' };

const NEARBY_WINDOW_MS = 60 * 60 * 1000;
const LOW_ORBIT_MAX_KM = 2000;

export function filterPasses(passes: SatellitePass[], { category, zone }: SatelliteFilters, now: number) {
  return passes.filter((pass) => (category === 'all' || pass.category === category) && isInZone(pass, zone, now));
}

export function categoryChips(passes: SatellitePass[], zone: SatelliteZone, now: number): ChipOption<CategoryFilter>[] {
  const inZone = passes.filter((pass) => isInZone(pass, zone, now));
  return [
    { value: 'all', label: 'Tous', count: inZone.length },
    ...SATELLITE_CATEGORIES.map(({ category, label, color }) => ({
      value: category,
      label,
      color,
      count: inZone.filter((pass) => pass.category === category).length,
    })),
  ];
}

export function describeFilters({ category, zone }: SatelliteFilters, count: number) {
  const categoryLabel = SATELLITE_CATEGORIES.find((option) => option.category === category)?.label ?? 'Tous les objets';
  const zoneLabel = zone === 'all' ? null : SATELLITE_ZONES.find((option) => option.value === zone)?.label;
  return [categoryLabel, zoneLabel, count].filter((part) => part !== null).join(' · ');
}

function isInZone({ prediction }: SatellitePass, zone: SatelliteZone, now: number) {
  if (zone === 'lowOrbit') return prediction.altitudeKm !== null && prediction.altitudeKm < LOW_ORBIT_MAX_KM;
  if (zone === 'nearby') {
    const visibleNow = (prediction.elevation ?? -90) >= PASS_ELEVATION_DEGREES;
    const passingSoon = prediction.nextPassAt !== null && prediction.nextPassAt - now <= NEARBY_WINDOW_MS;
    return visibleNow || passingSoon;
  }
  return true;
}
