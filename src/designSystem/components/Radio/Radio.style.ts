import { StyleSheet } from 'react-native';

import { Radius } from '@/designSystem/abstracts/layout';
import { styles as checkboxStyles } from '@/designSystem/components/Checkbox/Checkbox.style';

export const styles = StyleSheet.create({
  ...checkboxStyles,
  indicator: {
    ...checkboxStyles.indicator,
    borderRadius: Radius.full,
  },
});
