import { View } from 'react-native';

import { Typography } from '@/designSystem/components/Typography/Typography';
import { styles } from '@/designSystem/components/ValueTile/ValueTile.style';

type ValueTileProps = {
  value: string;
  label: string;
};

export function ValueTile({ value, label }: ValueTileProps) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${value} ${label}`}>
      <Typography variant="countdown" color="titleWhite">
        {value}
      </Typography>
      <Typography variant="caption" weight="medium" color="textLight">
        {label}
      </Typography>
    </View>
  );
}
