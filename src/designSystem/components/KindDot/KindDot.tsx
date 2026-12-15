import { View } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/KindDot/KindDot.style';

export function KindDot({ color }: { color: ThemeColor }) {
  return <View style={[styles.ring, { borderColor: Colors[color] }]} />;
}
