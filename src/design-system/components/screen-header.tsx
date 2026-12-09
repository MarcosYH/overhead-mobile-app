import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing, Type } from '../tokens';

type Props = {
  title?: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
};

export function ScreenHeader({ title, subtitle, left, right }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.two }]}>
      {left}
      <View style={styles.titles}>
        {title ? (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function FiltersButton({ onPress, count }: { onPress: () => void; count?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count ? `Filtres, ${count} actifs` : 'Filtres'}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.filters, pressed && styles.pressed]}>
      <Text style={styles.filtersLabel}>Filtres</Text>
      <Image source={require('@/assets/icons/filters.svg')} style={styles.filtersIcon} contentFit="contain" />
    </Pressable>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={onPress} hitSlop={12}>
      <Image source={require('@/assets/icons/back.svg')} style={styles.back} contentFit="contain" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.five,
    paddingHorizontal: Spacing.six,
    paddingBottom: Spacing.three,
    backgroundColor: Colors.background,
  },
  titles: {
    flex: 1,
  },
  title: {
    ...Type.screenTitle,
    color: Colors.text,
  },
  subtitle: {
    fontFamily: Type.screenTitle.fontFamily,
    fontSize: 14,
    lineHeight: 25,
    color: Colors.text,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  filtersLabel: {
    ...Type.button,
    color: Colors.text,
  },
  filtersIcon: {
    width: 20,
    height: 20,
  },
  back: {
    width: 30,
    height: 30,
    transform: [{ rotate: '180deg' }],
  },
  pressed: {
    opacity: 0.7,
  },
});
