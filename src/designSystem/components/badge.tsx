import { View } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/badge.style';
import { Typography } from '@/designSystem/components/typography';

type BadgeProps = {
  label: string;
  color: ThemeColor;
};

export function Badge({ label, color }: BadgeProps) {
  return (
    <View style={[styles.badge, { borderColor: Colors[color] }]}>
      <View style={[styles.dot, { backgroundColor: Colors[color] }]} />
      <Typography variant="overline" weight="bold" color={color}>
        {label}
      </Typography>
    </View>
  );
}
