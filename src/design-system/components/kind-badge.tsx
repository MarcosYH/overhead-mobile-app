import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { ObjectKind } from '@/types';

import { KindColors } from '../tokens';

export function KindBadge({ kind, size = 28 }: { kind: ObjectKind; size?: number }) {
  if (kind === 'iss') {
    return <Image source={require('@/assets/icons/type-station.svg')} style={{ width: size, height: size }} />;
  }
  // Same proportions as the asset: 22/28 diameter, 2.5/28 stroke.
  const diameter = (size * 22) / 28;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={{
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          borderWidth: (size * 2.5) / 28,
          borderColor: KindColors[kind],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
