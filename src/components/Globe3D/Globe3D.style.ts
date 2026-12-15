import type { DOMProps } from 'expo/dom';
import type { CSSProperties } from 'react';
import { StyleSheet } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';

const FOCUS_LIFT = '-20%';
const LIFT_DELAY_MS = 700;
const LIFT_MS = 1400;

export const styles = StyleSheet.create({
  globe: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.backgroundDarker,
  },
  credits: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
});

export const globeHost: DOMProps = {
  containerStyle: styles.globe,
  scrollEnabled: false,
  contentInsetAdjustmentBehavior: 'never',
  nestedScrollEnabled: true,
};

export function liftStyle(lifted: boolean): CSSProperties {
  return {
    transform: `translateY(${lifted ? FOCUS_LIFT : '0'})`,
    transition: `transform ${LIFT_MS}ms ease-in-out ${LIFT_DELAY_MS}ms`,
  };
}
