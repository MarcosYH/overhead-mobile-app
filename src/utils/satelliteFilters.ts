import type { SatellitePass } from '@/context/satellitePasses';
import { PASS_ELEVATION_DEGREES } from '@/utils/satellite-predictions';
import { SATELLITE_KINDS, type SatelliteKind } from '@/utils/satelliteKinds';

export type SatelliteZone = (typeof SATELLITE_ZONES)[number]['zone'];

export type SatelliteFilters = {
  kinds: SatelliteKind[];
  zone: SatelliteZone;
};

export const SATELLITE_ZONES = [
  { zone: 'nearby', label: 'Autour de moi' },
  { zone: 'lowOrbit', label: 'Orbites basses' },
  { zone: 'all', label: 'Tout' },
] as const;

export const DEFAULT_FILTERS: SatelliteFilters = {
  kinds: SATELLITE_KINDS.map(({ kind }) => kind),
  zone: 'all',
};

const NEARBY_WINDOW_MS = 60 * 60 * 1000;
const LOW_ORBIT_MAX_KM = 2000;

export function filterPasses(passes: SatellitePass[], filters: SatelliteFilters, now: number) {
  return passes.filter((pass) => filters.kinds.includes(pass.kind) && isInZone(pass, filters.zone, now));
}

export function countByKind(passes: SatellitePass[], zone: SatelliteZone, now: number) {
  const counts = Object.fromEntries(SATELLITE_KINDS.map(({ kind }) => [kind, 0])) as Record<SatelliteKind, number>;
  passes.forEach((pass) => {
    if (isInZone(pass, zone, now)) counts[pass.kind] += 1;
  });
  return counts;
}

export function describeFilters({ kinds, zone }: SatelliteFilters) {
  const zoneLabel = SATELLITE_ZONES.find((option) => option.zone === zone)?.label ?? '';
  if (kinds.length === SATELLITE_KINDS.length) return zoneLabel;
  if (kinds.length === 0) return 'Aucun type sélectionné';
  const kindLabels = SATELLITE_KINDS.filter(({ kind }) => kinds.includes(kind)).map(({ label }) => label);
  return `${kindLabels.join(', ')} · ${zoneLabel}`;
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
