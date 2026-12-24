import type { FilterCriteria } from '@/components/Globe3D/Globe3D';

export const DEFAULT_CRITERIA: FilterCriteria = {
  categories: { plane: true, satellite: true, debris: true },
  scope: 'everything',
  observer: null,
};
