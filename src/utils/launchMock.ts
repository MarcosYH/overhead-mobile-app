import launchesMock from '@/data/mocks/launchesMock.json';
import type { Launch } from '@/utils/launchParser';
import { parseLaunches } from '@/utils/launchParser';

export const USE_LAUNCHES_MOCK = process.env.EXPO_PUBLIC_LAUNCHES_MOCK === 'true';

export function mockLaunches(): Launch[] {
  const shift = Math.max(0, Date.now() - Date.parse(launchesMock.savedAt));
  const move = (time: number | null) => (time === null ? null : time + shift);
  return parseLaunches(launchesMock).map((launch) => ({
    ...launch,
    net: launch.net + shift,
    windowStart: move(launch.windowStart),
    windowEnd: move(launch.windowEnd),
  }));
}
