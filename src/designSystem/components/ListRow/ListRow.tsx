import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { IconFiles, iconFrame } from '@/designSystem/base/icons';
import { styles } from '@/designSystem/components/ListRow/ListRow.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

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
      {trailing ?? <Image source={IconFiles.chevron} tintColor={Colors.textLight} style={iconFrame('small')} />}
    </Pressable>
  );
}
