import { StyleSheet } from 'react-native';

import { BorderWidths, IconSizes, Radius } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  ring: {
    width: IconSizes.medium,
    height: IconSizes.medium,
    borderRadius: Radius.full,
    borderWidth: BorderWidths.thick,
  },
});
