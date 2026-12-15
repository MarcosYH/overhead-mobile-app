import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import bold from 'expo-symbols/androidWeights/bold';
import { Pressable } from 'react-native';

import { Colors } from '@/designSystem/abstracts/colors';
import { IconSizes } from '@/designSystem/abstracts/layout';
import { styles } from '@/designSystem/components/RoundButton/RoundButton.style';

type RoundButtonProps = {
  symbol: SymbolViewProps['name'];
  label: string;
  onPress: () => void;
};

export function RoundButton({ symbol, label, onPress }: RoundButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.button}>
      <SymbolView
        name={symbol}
        size={IconSizes.small}
        tintColor={Colors.backgroundDarker}
        weight={{ ios: 'bold', android: bold }}
      />
    </Pressable>
  );
}
