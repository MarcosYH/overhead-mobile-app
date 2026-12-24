import { View } from 'react-native';

import { styles } from '@/components/GlobeHeader/GlobeHeader.style';
import { KindCounter } from '@/components/KindCounter/KindCounter';
import { Checkbox } from '@/designSystem/components/Checkbox/Checkbox';
import { Dropdown } from '@/designSystem/components/Dropdown/Dropdown';
import { Radio } from '@/designSystem/components/Radio/Radio';
import type { KindCounts, ObjectFilters } from '@/hooks/useObjectFilters';

type GlobeHeaderProps = {
  counts: KindCounts;
  filters: ObjectFilters;
};

export function GlobeHeader({ counts, filters }: GlobeHeaderProps) {
  const { kinds, scope, toggleKind, selectScope } = filters;
  return (
    <View style={styles.header}>
      <Dropdown label="Filtres" icon="filters">
        <Checkbox label="Avions" selected={kinds.plane} onPress={() => toggleKind('plane')} />
        <Checkbox
          label="Satellites"
          selected={kinds.satellite}
          onPress={() => toggleKind('satellite')}
        />
        <Checkbox label="Débris" selected={kinds.debris} onPress={() => toggleKind('debris')} />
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
      <KindCounter counts={counts} kinds={kinds} />
    </View>
  );
}
