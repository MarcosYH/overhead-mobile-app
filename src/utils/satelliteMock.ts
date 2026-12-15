import satellitesMock from '@/data/satellitesMock.json';
import type { Satellite, SatelliteGroup } from '@/types/satellite';
import { parseSatellites } from '@/utils/satelliteParser';

export const USE_SATELLITES_MOCK = process.env.EXPO_PUBLIC_SATELLITES_MOCK === 'true';

export function mockSatellites(group: SatelliteGroup): Satellite[] {
  return parseSatellites(satellitesMock[group], group);
}
