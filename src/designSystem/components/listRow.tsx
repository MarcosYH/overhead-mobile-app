import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/designSystem/components/icon';
import { styles } from '@/designSystem/components/listRow.style';
import { Typography } from '@/designSystem/components/typography';

type ListRowProps = {
  title: string;
  detail: string;
  leading?: ReactNode;
  onPress?: () => void;
};

export function ListRow({ title, detail, leading, onPress }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${detail}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {leading}
      <View style={styles.texts}>
        <Typography variant="label" weight="bold" color="titleWhite" numberOfLines={1}>
          {title}
        </Typography>
        <Typography variant="dataSmall" color="textLight" numberOfLines={1}>
          {detail}
        </Typography>
      </View>
      <Icon name="chevron" size="small" color="textLight" />
    </Pressable>
  );
}
