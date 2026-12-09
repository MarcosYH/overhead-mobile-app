import { Image } from 'expo-image';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing, Type } from '../tokens';

const TABS = [
  {
    name: 'index',
    label: 'Globe',
    icon: require('@/assets/icons/tab-globe.svg'),
    iconActive: require('@/assets/icons/tab-globe-active.svg'),
  },
  {
    name: 'list',
    label: 'Au-dessus',
    icon: require('@/assets/icons/tab-above.svg'),
    iconActive: require('@/assets/icons/tab-above-active.svg'),
  },
  {
    name: 'launches',
    label: 'Lancements',
    icon: require('@/assets/icons/tab-launches.svg'),
    iconActive: require('@/assets/icons/tab-launches-active.svg'),
  },
  {
    name: 'profile',
    label: 'Profil',
    icon: require('@/assets/icons/tab-profile.svg'),
    iconActive: require('@/assets/icons/tab-profile-active.svg'),
  },
] as const;

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeName = state.routes[state.index]?.name;
  // The detail sheet is opened from Globe or Au-dessus: keep "Au-dessus" highlighted, as in the design.
  const highlighted = activeName?.startsWith('object/') ? 'list' : activeName;

  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, Spacing.two) }]}>
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const route = state.routes.find((r) => r.name === tab.name);
          const active = highlighted === tab.name;
          return (
            <Pressable
              key={tab.name}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!route) return;
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!active && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
              style={({ pressed }) => [styles.tab, active && styles.tabActive, pressed && styles.pressed]}>
              <Image source={active ? tab.iconActive : tab.icon} style={styles.icon} contentFit="contain" />
              <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: Colors.overlay,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  bar: {
    flexDirection: 'row',
    gap: Spacing.one,
    padding: 6,
    borderRadius: Radius.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
    paddingVertical: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabActive: {
    borderColor: Colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 30,
    height: 30,
  },
  label: {
    ...Type.caption,
    color: Colors.text,
  },
  labelActive: {
    color: Colors.accent,
  },
});
