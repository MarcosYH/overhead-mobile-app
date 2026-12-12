import type { ReactNode } from 'react';
import { View } from 'react-native';

import { styles } from '@/designSystem/components/screenHeader.style';
import { Typography } from '@/designSystem/components/typography';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
};

export function ScreenHeader({ title, subtitle, action }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        <Typography variant="screenTitle" color="titleWhite" accessibilityRole="header">
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" weight="bold" color="titleWhite">
            {subtitle}
          </Typography>
        )}
      </View>
      {action}
    </View>
  );
}
