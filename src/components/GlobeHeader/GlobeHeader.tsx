import { RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';

import { scopeFrame, styles } from '@/components/GlobeHeader/GlobeHeader.style';
import { CategoryCounter } from '@/components/CategoryCounter/CategoryCounter';
import type { ObjectScope } from '@/components/Globe3D/Globe3D';
import { Colors } from '@/designSystem/abstracts/colors';
import { Checkbox } from '@/designSystem/components/Checkbox/Checkbox';
import { Dropdown } from '@/designSystem/components/Dropdown/Dropdown';
import { FilterChips, type ChipOption } from '@/designSystem/components/FilterChips/FilterChips';
import type { ObjectFilters } from '@/hooks/useObjectFilters';
import type { CategoryCounts } from '@/utils/trackedObjects';

type GlobeHeaderProps = {
  counts: CategoryCounts;
  filters: ObjectFilters;
  refreshing: boolean;
  onRefresh: () => void;
};

const ScopeOptions: ChipOption<ObjectScope>[] = [
  { value: 'everything', label: 'Tout' },
  { value: 'nearby', label: 'Autour de moi' },
  { value: 'lowOrbit', label: 'Orbite basse' },
  { value: 'mediumOrbit', label: 'Orbite moyenne' },
  { value: 'highOrbit', label: 'Orbite haute' },
];

export function GlobeHeader({ counts, filters, refreshing, onRefresh }: GlobeHeaderProps) {
  const { criteria, toggleCategory, selectScope } = filters;
  const { categories, scope } = criteria;
  const { width } = useWindowDimensions();
  return (
    <ScrollView
      style={styles.pullArea}
      contentContainerStyle={styles.header}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accentOrange} />}
    >
      <Dropdown label="Filtres" icon="filters">
        <Checkbox label="Avions" selected={categories.plane} onPress={() => toggleCategory('plane')} />
        <Checkbox
          label="Satellites"
          selected={categories.satellite}
          onPress={() => toggleCategory('satellite')}
        />
        <Checkbox label="Débris" selected={categories.debris} onPress={() => toggleCategory('debris')} />
        <View style={styles.divider} />
        <View style={scopeFrame(width)}>
          <FilterChips options={ScopeOptions} selected={[scope]} onPress={selectScope} />
        </View>
      </Dropdown>
      <CategoryCounter counts={counts} categories={categories} />
    </ScrollView>
  );
}
