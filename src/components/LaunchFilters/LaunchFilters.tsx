import { FilterChips } from '@/designSystem/components/FilterChips/FilterChips';
import { FilterSection } from '@/designSystem/components/FilterSection/FilterSection';
import { FilterSheet } from '@/designSystem/components/FilterSheet/FilterSheet';
import type { Launch } from '@/utils/launchParser';
import type { LaunchFilters as Filters } from '@/utils/launchFilters';
import { LAUNCH_PERIODS, providerChips } from '@/utils/launchFilters';

type LaunchFiltersProps = {
  visible: boolean;
  launches: Launch[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  onClose: () => void;
};

export function LaunchFilters({ visible, launches, filters, onChange, onClose }: LaunchFiltersProps) {
  return (
    <FilterSheet visible={visible} onClose={onClose}>
      <FilterSection title="Agence">
        <FilterChips
          options={providerChips(launches)}
          selected={[filters.provider]}
          onPress={(provider) => onChange({ ...filters, provider })}
        />
      </FilterSection>
      <FilterSection title="Période">
        <FilterChips
          options={[...LAUNCH_PERIODS]}
          selected={[filters.period]}
          onPress={(period) => onChange({ ...filters, period })}
        />
      </FilterSection>
    </FilterSheet>
  );
}
