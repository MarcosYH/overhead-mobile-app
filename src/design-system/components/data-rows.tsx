import { StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing, Type } from '../tokens';

export type DataRow = { label: string; value: string };

export function DataRows({ rows }: { rows: DataRow[] }) {
  return rows.map((row) => (
    <View key={row.label} style={styles.row}>
      <Text style={styles.label}>{row.label}</Text>
      <Text style={styles.value} numberOfLines={1}>
        {row.value}
      </Text>
    </View>
  ));
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  label: {
    ...Type.caption,
    flex: 1,
    color: Colors.inkLabel,
  },
  value: {
    ...Type.data,
    color: Colors.ink,
    textAlign: 'right',
    flexShrink: 1,
  },
});
