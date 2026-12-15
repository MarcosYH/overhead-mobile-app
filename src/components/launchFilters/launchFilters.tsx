import { FilterChips } from '@/designSystem/components/filterChips';
import { FilterSection } from '@/designSystem/components/filterSection';
import { FilterSheet } from '@/designSystem/components/filterSheet';
import type { Launch } from '@/services/launchLibrary.service';
import { LAUNCH_PERIODS, type LaunchFilters as Filters, providerChips } from '@/utils/launchFilters';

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
