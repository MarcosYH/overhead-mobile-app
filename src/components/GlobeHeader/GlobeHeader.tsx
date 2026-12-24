import { RefreshControl, ScrollView, View } from 'react-native';

import { styles } from '@/components/GlobeHeader/GlobeHeader.style';
import { CategoryCounter } from '@/components/CategoryCounter/CategoryCounter';
import type { ObjectScope } from '@/components/Globe3D/Globe3D';
import { Colors } from '@/designSystem/abstracts/colors';
import { Checkbox } from '@/designSystem/components/Checkbox/Checkbox';
import { Dropdown } from '@/designSystem/components/Dropdown/Dropdown';
import { Radio } from '@/designSystem/components/Radio/Radio';
import type { ObjectFilters } from '@/hooks/useObjectFilters';
import type { CategoryCounts } from '@/utils/trackedObjects';

type GlobeHeaderProps = {
  counts: CategoryCounts;
  filters: ObjectFilters;
  refreshing: boolean;
  onRefresh: () => void;
};

const ScopeLabels: Record<ObjectScope, string> = {
  everything: 'Tout',
  nearby: 'Autour de moi',
  lowOrbit: 'Orbite basse',
  mediumOrbit: 'Orbite moyenne',
  highOrbit: 'Orbite haute',
};

export function GlobeHeader({ counts, filters, refreshing, onRefresh }: GlobeHeaderProps) {
  const { criteria, toggleCategory, selectScope } = filters;
  const { categories, scope } = criteria;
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
        <View accessibilityRole="radiogroup">
          {(Object.keys(ScopeLabels) as ObjectScope[]).map((option) => (
            <Radio
              key={option}
              label={ScopeLabels[option]}
              selected={scope === option}
              onPress={() => selectScope(option)}
            />
          ))}
        </View>
      </Dropdown>
      <CategoryCounter counts={counts} categories={categories} />
    </ScrollView>
  );
}
