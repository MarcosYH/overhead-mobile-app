import type { ThemeColor } from '@/designSystem/abstracts/colors';

export type SatelliteGroup = 'STATIONS' | 'VISUAL' | 'IRIDIUM-33-DEBRIS';

export type SatelliteKind = 'station' | 'satellite' | 'debris';

export const SATELLITE_KINDS = [
  { kind: 'station', group: 'STATIONS', label: 'Stations', single: 'Station spatiale', color: 'kindStation' },
  { kind: 'satellite', group: 'VISUAL', label: 'Satellites', single: 'Satellite', color: 'kindSatellite' },
  { kind: 'debris', group: 'IRIDIUM-33-DEBRIS', label: 'Débris', single: 'Débris', color: 'kindDebris' },
] as const satisfies readonly { kind: SatelliteKind; group: SatelliteGroup; label: string; single: string; color: ThemeColor }[];

export function kindInfo(kind: SatelliteKind) {
  return SATELLITE_KINDS.find((info) => info.kind === kind) ?? SATELLITE_KINDS[0];
}
