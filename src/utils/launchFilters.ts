import type { ChipOption } from '@/designSystem/components/FilterChips/FilterChips';
import type { Launch } from '@/utils/launchParser';

export type LaunchPeriod = 'week' | 'month' | 'all';

export type LaunchFilters = {
  provider: string;
  period: LaunchPeriod;
};

export const LAUNCH_PERIODS = [
  { value: 'week', label: '7 jours' },
  { value: 'month', label: '30 jours' },
  { value: 'all', label: 'Tout' },
] as const satisfies readonly { value: LaunchPeriod; label: string }[];

export const DEFAULT_LAUNCH_FILTERS: LaunchFilters = { provider: 'all', period: 'all' };

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const PERIOD_DAYS: Record<LaunchPeriod, number> = { week: 7, month: 30, all: Infinity };
const TOP_PROVIDERS = 5;

export function filterLaunches(launches: Launch[], { provider, period }: LaunchFilters, now: number) {
  return launches.filter(
    (launch) =>
      launch.net > now - HOUR_MS &&
      launch.net - now <= PERIOD_DAYS[period] * DAY_MS &&
      (provider === 'all' || launch.provider === provider),
  );
}

export function providerChips(launches: Launch[]): ChipOption<string>[] {
  const counts = new Map<string, number>();
  for (const { provider } of launches) counts.set(provider, (counts.get(provider) ?? 0) + 1);
  const top = [...counts].sort((first, second) => second[1] - first[1]).slice(0, TOP_PROVIDERS);
  return [
    { value: 'all', label: 'Toutes', count: launches.length },
    ...top.map(([provider, count]) => ({ value: provider, label: provider, count })),
  ];
}

export function describeLaunchFilters({ provider, period }: LaunchFilters) {
  const periodLabel = period === 'all' ? null : LAUNCH_PERIODS.find((option) => option.value === period)?.label;
  return [provider === 'all' ? null : provider, periodLabel].filter(Boolean).join(' · ') || 'Toutes les agences';
}
