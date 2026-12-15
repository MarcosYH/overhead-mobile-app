import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import { TabList, TabSlot, Tabs, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from '@/components/navBar/navBar.style';
import { TabBarSize } from '@/designSystem/abstracts/layout';
import { Colors } from '@/designSystem/abstracts/colors';
import { IconFiles, iconFrame, type IconName } from '@/designSystem/base/icons';
import { Typography } from '@/designSystem/components/Typography/Typography';

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & { icon: IconName; label: string };

type TabBarProps = TabListProps & { onTop: boolean };

export function TabNavigator() {
  const onTop = usePathname() === '/';
  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <TabBar onTop={onTop}>
          <TabTrigger name="globe" href="/" asChild>
            <TabButton icon="tabGlobe" label="Globe" />
          </TabTrigger>
          <TabTrigger name="auDessus" href="/auDessus" asChild>
            <TabButton icon="tabOverhead" label="Au-dessus" />
          </TabTrigger>
          <TabTrigger name="lancements" href="/lancements" asChild>
            <TabButton icon="tabLaunches" label="Lancements" />
          </TabTrigger>
          <TabTrigger name="profil" href="/profil" asChild>
            <TabButton icon="tabProfile" label="Profil" />
          </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}

function TabBar({ children, onTop, ...props }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...props}
      style={[
        styles.footer,
        onTop ? styles.onTop : styles.fixed,
        { height: TabBarSize + insets.bottom, paddingBottom: insets.bottom },
      ]}>
      <View style={styles.bar}>{children}</View>
    </View>
  );
}

function TabButton({ icon, label, isFocused, ...props }: TabButtonProps) {
  const color = isFocused ? 'textLighter' : 'titleWhite';
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={[styles.tab, isFocused && styles.tabFocused]}>
      <Image source={IconFiles[icon]} tintColor={Colors[color]} style={iconFrame('large')} />
      <Typography variant="caption" color={color} numberOfLines={1}>
        {label}
      </Typography>
    </Pressable>
  );
}
