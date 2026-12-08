import { StyleSheet, View } from 'react-native';

import { Colors, KindColors } from '@/constants/theme';
import type { ObjectKind } from '@/types/sky';

import { Icon, type IconName } from './icon';

const KIND_ICON: Record<ObjectKind, IconName> = {
  iss: 'satellite',
  aircraft: 'aircraft',
  satellite: 'satellite',
  debris: 'debris',
};

/** Neutral circle with the object family icon, tinted with the family colour. */
export function KindBadge({ kind, size = 40 }: { kind: ObjectKind; size?: number }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name={KIND_ICON[kind]} size={size * 0.45} color={KindColors[kind]} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceRaised,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
