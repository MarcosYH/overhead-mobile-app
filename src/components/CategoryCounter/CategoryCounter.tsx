import { View } from 'react-native';

import { markerTone, styles } from '@/components/CategoryCounter/CategoryCounter.style';
import { Typography } from '@/designSystem/components/Typography/Typography';
import { CategoryTones, type TrackedObjectCategory } from '@/services/globeObjects.service';
import type { CategoryCounts, CategorySelection } from '@/hooks/useObjectFilters';

type CategoryCounterProps = {
  counts: CategoryCounts;
  categories: CategorySelection;
};

type CategoryRowProps = {
  category: TrackedObjectCategory;
  count: number;
};

const CategoryLabels: Record<TrackedObjectCategory, string> = {
  plane: 'Avions',
  satellite: 'Satellites',
  debris: 'Débris',
};

export function CategoryCounter({ counts, categories }: CategoryCounterProps) {
  const shownCategories = (Object.keys(CategoryLabels) as TrackedObjectCategory[]).filter((category) => categories[category]);
  return (
    <View style={styles.counter}>
      {shownCategories.map((category) => (
        <CategoryRow key={category} category={category} count={counts[category]} />
      ))}
    </View>
  );
}

function CategoryRow({ category, count }: CategoryRowProps) {
  return (
    <View style={styles.entry}>
      <Typography variant="label" color="textLight">
        {CategoryLabels[category]}{' '}
        <Typography variant="dataLarge" color="textLighter">
          {count}
        </Typography>
      </Typography>
      <View style={[styles.marker, markerTone(CategoryTones[category])]} />
    </View>
  );
}
