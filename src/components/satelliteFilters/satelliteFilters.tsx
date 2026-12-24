import { FilterChips } from '@/designSystem/components/FilterChips/FilterChips';
import { FilterSection } from '@/designSystem/components/FilterSection/FilterSection';
import { FilterSheet } from '@/designSystem/components/FilterSheet/FilterSheet';
import type { SatelliteFilters as Filters } from '@/utils/satelliteFilters';
import type { SatellitePass } from '@/context/satellitePasses';
import { categoryChips, SATELLITE_ZONES } from '@/utils/satelliteFilters';

type SatelliteFiltersProps = {
  visible: boolean;
  passes: SatellitePass[];
  filters: Filters;
  now: number;
  onChange: (filters: Filters) => void;
  onClose: () => void;
};

export function SatelliteFilters({ visible, passes, filters, now, onChange, onClose }: SatelliteFiltersProps) {
  return (
    <FilterSheet visible={visible} onClose={onClose}>
      <FilterSection title="Objets">
        <FilterChips
          options={categoryChips(passes, filters.zone, now)}
          selected={[filters.category]}
          onPress={(category) => onChange({ ...filters, category })}
        />
      </FilterSection>
      <FilterSection title="Zone">
        <FilterChips
          options={[...SATELLITE_ZONES]}
          selected={[filters.zone]}
          onPress={(zone) => onChange({ ...filters, zone })}
        />
      </FilterSection>
    </FilterSheet>
  );
}
