import type { DOMProps } from 'expo/dom';
import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';

export const styles = StyleSheet.create({
  globe: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.backgroundDarker,
  },
});

export const globeHost: DOMProps = {
  containerStyle: styles.globe,
  scrollEnabled: false,
  contentInsetAdjustmentBehavior: 'never',
  nestedScrollEnabled: true,
};
