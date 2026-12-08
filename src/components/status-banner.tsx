import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { Icon, type IconName } from './icon';

type Props = {
  message: string;
  tone?: 'info' | 'warning' | 'error';
  icon?: IconName;
};

const TONES = {
  info: Colors.textSecondary,
  warning: Colors.warning,
  error: Colors.danger,
};

export function StatusBanner({ message, tone = 'info', icon = 'info' }: Props) {
  const color = TONES[tone];
  return (
    <View style={[styles.banner, { borderColor: `${color}66`, backgroundColor: `${color}1A` }]}>
      <Icon name={icon} size={16} color={color} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginHorizontal: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.small,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
  },
});
