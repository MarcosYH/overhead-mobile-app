import { Image } from 'expo-image';
import { Pressable } from 'react-native';

import { styles } from '@/designSystem/components/FilterButton/FilterButton.style';
import { Colors } from '@/designSystem/abstracts/colors';
import { IconFiles, iconFrame } from '@/designSystem/base/icons';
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
      <Image source={IconFiles.filters} tintColor={Colors.titleWhite} style={iconFrame()} />
    </Pressable>
  );
}
