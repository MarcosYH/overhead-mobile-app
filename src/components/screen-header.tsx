import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

import { Icon } from './icon';

/** On the web, native tabs are a bar fixed at the top of the page (24 px offset + 40 px high). */
const WebTabBarInset = Platform.OS === 'web' ? 72 : 0;

type Props = {
  title: string;
  subtitle?: string;
  /** Shows the button that opens the Infos screen (filters, about, credits) */
  showInfo?: boolean;
  right?: ReactNode;
};

export function ScreenHeader({ title, subtitle, showInfo = true, right }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.two + WebTabBarInset }]}>
      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {showInfo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Infos, filtres et crédits"
          hitSlop={12}
          onPress={() => router.push('/info')}
          style={({ pressed }) => [styles.infoButton, pressed && styles.pressed]}>
          <Icon name="info" size={22} color={Colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    backgroundColor: Colors.background,
  },
  titles: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  infoButton: {
    padding: Spacing.one,
  },
  pressed: {
    opacity: 0.6,
  },
});
