import type { ChipOption } from '@/designSystem/components/FilterChips/FilterChips';
import type { SatellitePass } from '@/context/satellitePasses';
import { PASS_ELEVATION_DEGREES } from '@/utils/satellite-predictions';
import { SATELLITE_KINDS, type SatelliteKind } from '@/utils/satelliteKinds';

export type SatelliteZone = 'all' | 'nearby' | 'lowOrbit';

export type KindFilter = SatelliteKind | 'all';

export type SatelliteFilters = {
  kind: KindFilter;
  zone: SatelliteZone;
};

export const SATELLITE_ZONES = [
  { value: 'all', label: 'Tout' },
  { value: 'nearby', label: 'Autour de moi' },
  { value: 'lowOrbit', label: 'Orbites basses' },
] as const satisfies readonly { value: SatelliteZone; label: string }[];

export const DEFAULT_FILTERS: SatelliteFilters = { kind: 'all', zone: 'all' };

const NEARBY_WINDOW_MS = 60 * 60 * 1000;
const LOW_ORBIT_MAX_KM = 2000;

export function filterPasses(passes: SatellitePass[], { kind, zone }: SatelliteFilters, now: number) {
  return passes.filter((pass) => (kind === 'all' || pass.kind === kind) && isInZone(pass, zone, now));
}

export function kindChips(passes: SatellitePass[], zone: SatelliteZone, now: number): ChipOption<KindFilter>[] {
  const inZone = passes.filter((pass) => isInZone(pass, zone, now));
  return [
    { value: 'all', label: 'Tous', count: inZone.length },
    ...SATELLITE_KINDS.map(({ kind, label, color }) => ({
      value: kind,
      label,
      color,
      count: inZone.filter((pass) => pass.kind === kind).length,
    })),
  ];
}

export function describeFilters({ kind, zone }: SatelliteFilters, count: number) {
  const kindLabel = SATELLITE_KINDS.find((option) => option.kind === kind)?.label ?? 'Tous les objets';
  const zoneLabel = zone === 'all' ? null : SATELLITE_ZONES.find((option) => option.value === zone)?.label;
  return [kindLabel, zoneLabel, count].filter((part) => part !== null).join(' · ');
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
