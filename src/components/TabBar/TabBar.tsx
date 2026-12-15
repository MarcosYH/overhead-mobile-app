import { createContext } from 'react';
import { View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { styles } from '@/components/TabBar/TabBar.style';

type TabBarProps = ViewProps & {
  onHeight: (height: number) => void;
};

export const TabBarHeight = createContext(0);

export function TabBar({ onHeight, style, ...listProps }: TabBarProps) {
  return (
    <SafeAreaView
      edges={['bottom']}
      style={styles.footer}
      onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
    >
      <View {...listProps} style={[styles.list, style]} />
    </SafeAreaView>
  );
}
