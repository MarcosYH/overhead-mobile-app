import { View } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/Badge/Badge.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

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
