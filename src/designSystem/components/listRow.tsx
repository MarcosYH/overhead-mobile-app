import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/designSystem/components/icon';
import { styles } from '@/designSystem/components/listRow.style';
import { Typography } from '@/designSystem/components/typography';

type ListRowProps = {
  title: string;
  detail: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  detailVariant?: 'data' | 'text';
  onPress?: () => void;
};

export function ListRow({ title, detail, leading, trailing, detailVariant = 'data', onPress }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}, ${detail}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {leading}
      <View style={styles.texts}>
        <Typography variant="label" weight="bold" color="titleWhite" numberOfLines={1}>
          {title}
        </Typography>
        <Typography
          variant={detailVariant === 'data' ? 'dataSmall' : 'caption'}
          weight={detailVariant === 'data' ? undefined : 'medium'}
          color="textLight"
          numberOfLines={1}>
          {detail}
        </Typography>
      </View>
      {trailing ?? <Icon name="chevron" size="small" color="textLight" />}
    </Pressable>
  );
}
