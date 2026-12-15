import { TabList, TabSlot, Tabs, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from '@/components/navBar/navBar.style';
import { Icon, type IconName } from '@/designSystem/components/Icon/Icon';
import { Typography } from '@/designSystem/components/Typography/Typography';

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & { icon: IconName; label: string };

export function TabNavigator() {
  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <TabBar>
          <TabTrigger name="globe" href="/" asChild>
            <TabButton icon="globe" label="Globe" />
          </TabTrigger>
          <TabTrigger name="auDessus" href="/auDessus" asChild>
            <TabButton icon="list" label="Au-dessus" />
          </TabTrigger>
          <TabTrigger name="lancements" href="/lancements" asChild>
            <TabButton icon="rocket" label="Lancements" />
          </TabTrigger>
          <TabTrigger name="profil" href="/profil" asChild>
            <TabButton icon="profile" label="Profil" />
          </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}

function TabBar({ children, ...props }: TabListProps) {
  const insets = useSafeAreaInsets();
  return (
    <View {...props} style={[styles.footer, { paddingBottom: insets.bottom }]}>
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
      <Icon name={icon} size="large" color={color} />
      <Typography variant="caption" weight="medium" color={color} numberOfLines={1}>
        {label}
      </Typography>
    </Pressable>
  );
}
