import satellitesMock from '@/data/mocks/satellitesMock.json';
import type { SatelliteGroup } from '@/services/celestrak.service';
import type { TrackedObject } from '@/services/globeObjects.service';
import type { Satellite } from '@/utils/satelliteParser';
import { parseSatellites } from '@/utils/satelliteParser';

export const USE_SATELLITES_MOCK = process.env.EXPO_PUBLIC_SATELLITES_MOCK === 'true';

const MOCK_RECORDS: Partial<Record<SatelliteGroup, unknown[]>> = satellitesMock;

export function mockSatellites(group: SatelliteGroup): Satellite[] {
  const records = MOCK_RECORDS[group];
  return records ? parseSatellites(records, group) : [];
}

export function mockTrackedObjects(): TrackedObject[] {
  return [
    ...mockSatellites('VISUAL').map((record) => ({ category: 'satellite' as const, record })),
    ...mockSatellites('IRIDIUM-33-DEBRIS').map((record) => ({ category: 'debris' as const, record })),
  ];
}
