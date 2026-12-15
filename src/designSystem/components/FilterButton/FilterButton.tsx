import { Pressable } from 'react-native';

import { styles } from '@/designSystem/components/FilterButton/FilterButton.style';
import { Icon } from '@/designSystem/components/Icon/Icon';
import { Typography } from '@/designSystem/components/Typography/Typography';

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
