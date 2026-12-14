import { View } from 'react-native';

import { styles } from '@/components/satelliteFilters/satelliteFilters.style';
import { BottomSheet } from '@/designSystem/components/bottomSheet';
import { Button } from '@/designSystem/components/button';
import { Chip } from '@/designSystem/components/chip';
import { Typography } from '@/designSystem/components/typography';
import { DEFAULT_FILTERS, SATELLITE_ZONES, type SatelliteFilters as Filters } from '@/utils/satelliteFilters';
import { SATELLITE_KINDS, type SatelliteKind } from '@/utils/satelliteKinds';

type SatelliteFiltersProps = {
  visible: boolean;
  filters: Filters;
  counts: Record<SatelliteKind, number>;
  onChange: (filters: Filters) => void;
  onClose: () => void;
};

export function SatelliteFilters({ visible, filters, counts, onChange, onClose }: SatelliteFiltersProps) {
  function toggleKind(kind: SatelliteKind) {
    const kinds = filters.kinds.includes(kind)
      ? filters.kinds.filter((selected) => selected !== kind)
      : [...filters.kinds, kind];
    onChange({ ...filters, kinds });
  }

  return (
    <BottomSheet title="Filtres" visible={visible} onClose={onClose}>
      <View style={styles.section}>
        <Typography variant="overline" color="textLight">
          Type
        </Typography>
        <View style={styles.chips}>
          {SATELLITE_KINDS.map(({ kind, label, color }) => (
            <Chip
              key={kind}
              label={label}
              dotColor={color}
              count={counts[kind]}
              selected={filters.kinds.includes(kind)}
              multiple
              onPress={() => toggleKind(kind)}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Typography variant="overline" color="textLight">
          Zone
        </Typography>
        <View style={styles.chips}>
          {SATELLITE_ZONES.map(({ zone, label }) => (
            <Chip
              key={zone}
              label={label}
              selected={filters.zone === zone}
              onPress={() => onChange({ ...filters, zone })}
            />
          ))}
        </View>
      </View>
      <View style={styles.actions}>
        <Button label="Réinitialiser" onPress={() => onChange(DEFAULT_FILTERS)} />
      </View>
    </BottomSheet>
  );
}
