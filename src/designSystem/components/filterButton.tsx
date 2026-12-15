import { Pressable } from 'react-native';

import { styles } from '@/designSystem/components/filterButton.style';
import { Icon } from '@/designSystem/components/icon';
import { Typography } from '@/designSystem/components/typography';

export function FilterButton({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Typography variant="sectionTitle" color="titleWhite">
        Filtres
      </Typography>
      <Icon name="filters" />
    </Pressable>
  );
}
