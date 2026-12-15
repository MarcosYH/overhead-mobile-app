import { View } from 'react-native';

import { styles } from '@/designSystem/components/DataColumns/DataColumns.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type DataColumnsProps = {
  left: string[];
  right: string[];
};

export function DataColumns({ left, right }: DataColumnsProps) {
  return (
    <View style={styles.columns}>
      {[left, right].map((lines, index) => (
        <View key={index} style={index === 0 ? styles.left : styles.right}>
          {lines.map((line) => (
            <Typography key={line} variant="dataSmall" color="textLight">
              {line}
            </Typography>
          ))}
        </View>
      ))}
    </View>
  );
}
