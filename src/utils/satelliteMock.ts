import satellitesMock from '@/data/mocks/satellitesMock.json';
import type { TrackedObject } from '@/services/globeObjects.service';
import type { Satellite } from '@/utils/satelliteParser';
import type { SatelliteGroup } from '@/utils/satelliteKinds';
import { parseSatellites } from '@/utils/satelliteParser';

export const USE_SATELLITES_MOCK = process.env.EXPO_PUBLIC_SATELLITES_MOCK === 'true';

export function mockSatellites(group: SatelliteGroup): Satellite[] {
  return parseSatellites(satellitesMock[group], group);
}

export function mockTrackedObjects(): TrackedObject[] {
  return [
    ...mockSatellites('VISUAL').map((record) => ({ kind: 'satellite' as const, record })),
    ...mockSatellites('IRIDIUM-33-DEBRIS').map((record) => ({ kind: 'debris' as const, record })),
  ];
}
