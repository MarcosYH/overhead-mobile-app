import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Type } from '../tokens';
import { Icon, type IconName } from './icon';

type Props = {
  message: string;
  tone?: 'info' | 'warning' | 'error';
  icon?: IconName;
};

const TONES = {
  info: Colors.accent,
  warning: Colors.warning,
  error: Colors.danger,
};

export function StatusBanner({ message, tone = 'info', icon = 'info' }: Props) {
  const color = TONES[tone];
  return (
    <View style={[styles.banner, { borderColor: `${color}66` }]}>
      <Icon name={icon} size={15} color={color} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.lg,
    borderWidth: 1,
    backgroundColor: Colors.overlay,
  },
  text: {
    ...Type.caption,
    flex: 1,
    color: Colors.text,
  },
});
