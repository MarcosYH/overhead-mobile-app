import { type ChipOption, KindColors } from '@/design-system';
import type { ObjectKind, SkyObject, ToggleableKind } from '@/types';

export const KindLabels: Record<ObjectKind, string> = {
  iss: 'Station spatiale',
  aircraft: 'Avion',
  satellite: 'Satellite',
  debris: 'Débris',
};

export const KindPlurals: Record<ToggleableKind, string> = {
  aircraft: 'Avions',
  satellite: 'Satellites',
  debris: 'Débris',
};

const TOGGLEABLE: ToggleableKind[] = ['aircraft', 'satellite', 'debris'];

export function countByKind(objects: SkyObject[]): Record<ToggleableKind, number> {
  const counts = { aircraft: 0, satellite: 0, debris: 0 };
  for (const o of objects) if (o.kind !== 'iss') counts[o.kind] += 1;
  return counts;
}

export function kindChips(counts: Record<ToggleableKind, number>): ChipOption<ToggleableKind>[] {
  return TOGGLEABLE.map((kind) => ({ value: kind, label: KindPlurals[kind], color: KindColors[kind], count: counts[kind] }));
}
