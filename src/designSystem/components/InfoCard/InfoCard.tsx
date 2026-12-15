import { View } from 'react-native';

import { styles } from '@/designSystem/components/InfoCard/InfoCard.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

export type InfoRow = { label: string; value: string };

type InfoCardProps = {
  title: string;
  rows: InfoRow[];
};

export function InfoCard({ title, rows }: InfoCardProps) {
  return (
    <View style={styles.card}>
      <Typography variant="cardTitle" color="textDark" accessibilityRole="header">
        {title}
      </Typography>
      {rows.map(({ label, value }) => (
        <View key={label} style={styles.row}>
          <Typography variant="caption" weight="medium" color="titleDark" style={styles.label}>
            {label}
          </Typography>
          <Typography variant="data" color="textDark" numberOfLines={1}>
            {value}
          </Typography>
        </View>
      ))}
    </View>
  );
}
