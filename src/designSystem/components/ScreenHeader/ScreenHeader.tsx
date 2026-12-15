import type { ReactNode } from 'react';
import { View } from 'react-native';

import { HeaderButton } from '@/designSystem/components/HeaderButton/HeaderButton';
import { styles } from '@/designSystem/components/ScreenHeader/ScreenHeader.style';
import { Typography } from '@/designSystem/components/Typography/Typography';

type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  onBack?: () => void;
};

export function ScreenHeader({ title, subtitle, action, onBack }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      {onBack && <HeaderButton icon="back" label="Retour" size="large" color="textLight" flipped onPress={onBack} />}
      <View style={styles.titles}>
        <Typography variant="screenTitle" color="titleWhite" accessibilityRole="header" numberOfLines={onBack ? 1 : undefined}>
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
