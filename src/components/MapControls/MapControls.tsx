import { View } from 'react-native';

import { styles } from '@/components/MapControls/MapControls.style';
import { IconButton } from '@/designSystem/components/IconButton/IconButton';
import { RoundButton } from '@/designSystem/components/RoundButton/RoundButton';

type MapControlsProps = {
  onLocate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
};

export function MapControls({ onLocate, onZoomIn, onZoomOut }: MapControlsProps) {
  return (
    <View style={styles.column}>
      <IconButton icon="locate" label="Me localiser" size="large" onPress={onLocate} />
      <View style={styles.zoom}>
        <RoundButton symbol={{ ios: 'plus', android: 'add' }} label="Zoomer" onPress={onZoomIn} />
        <RoundButton symbol={{ ios: 'minus', android: 'remove' }} label="Dézoomer" onPress={onZoomOut} />
      </View>
    </View>
  );
}
