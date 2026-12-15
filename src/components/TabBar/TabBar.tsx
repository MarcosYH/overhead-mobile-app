import { View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from '@/components/TabBar/TabBar.style';

export function TabBar({ style, ...listProps }: ViewProps) {
  return (
    <SafeAreaView edges={['bottom']} style={styles.footer}>
      <View {...listProps} style={[styles.list, style]} />
    </SafeAreaView>
  );
}
