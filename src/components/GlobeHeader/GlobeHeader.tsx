import { RefreshControl, ScrollView, View } from 'react-native';

import { styles } from '@/components/GlobeHeader/GlobeHeader.style';
import { CategoryCounter } from '@/components/CategoryCounter/CategoryCounter';
import { Colors } from '@/designSystem/abstracts/colors';
import { Checkbox } from '@/designSystem/components/Checkbox/Checkbox';
import { Dropdown } from '@/designSystem/components/Dropdown/Dropdown';
import { Radio } from '@/designSystem/components/Radio/Radio';
import type { CategoryCounts, ObjectFilters } from '@/hooks/useObjectFilters';

type GlobeHeaderProps = {
  counts: CategoryCounts;
  filters: ObjectFilters;
  refreshing: boolean;
  onRefresh: () => void;
};

export function GlobeHeader({ counts, filters, refreshing, onRefresh }: GlobeHeaderProps) {
  const { categories, scope, toggleCategory, selectScope } = filters;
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
          <Radio
            label="Autour de moi"
            selected={scope === 'nearby'}
            onPress={() => selectScope('nearby')}
          />
          <Radio
            label="Orbites basses"
            selected={scope === 'lowOrbit'}
            onPress={() => selectScope('lowOrbit')}
          />
          <Radio
            label="Tout"
            selected={scope === 'everything'}
            onPress={() => selectScope('everything')}
          />
        </View>
      </Dropdown>
      <CategoryCounter counts={counts} categories={categories} />
    </ScrollView>
  );
}
