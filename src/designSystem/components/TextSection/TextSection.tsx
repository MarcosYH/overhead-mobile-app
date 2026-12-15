import type { ReactNode } from 'react';
import { View } from 'react-native';

import { styles } from '@/designSystem/components/TextSection/TextSection.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type TextSectionProps = {
  title: string;
  text: string;
  children?: ReactNode;
};

export function TextSection({ title, text, children }: TextSectionProps) {
  return (
    <View style={styles.section}>
      <Typography variant="sectionTitle" color="titleWhite" accessibilityRole="header">
        {title}
      </Typography>
      <Typography variant="body" weight="medium" color="textLight">
        {text}
      </Typography>
      {children}
    </View>
  );
}
