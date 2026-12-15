import type { ReactNode } from 'react';
import { View } from 'react-native';

import { styles } from '@/designSystem/components/FilterSection/FilterSection.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type FilterSectionProps = {
  title: string;
  children: ReactNode;
};

export function FilterSection({ title, children }: FilterSectionProps) {
  return (
    <View style={styles.section}>
      <Typography variant="overline" color="textLight">
        {title}
      </Typography>
      {children}
    </View>
  );
}
