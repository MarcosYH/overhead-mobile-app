import { View } from 'react-native';

import { Colors, type ThemeColor } from '@/designSystem/abstracts/colors';
import { styles } from '@/designSystem/components/ColorDot/ColorDot.style';

export function ColorDot({ color }: { color: ThemeColor }) {
  return <View style={[styles.ring, { borderColor: Colors[color] }]} />;
}
