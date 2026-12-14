import { StyleSheet } from 'react-native';

import { Spacing } from '@/designSystem/abstracts/layout';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.medium,
    padding: Spacing.xlarge,
  },
  message: {
    textAlign: 'center',
  },
});
