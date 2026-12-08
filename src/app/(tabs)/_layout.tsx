import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { Colors } from '@/constants/theme';

/** Bottom tabs: Globe · Liste (with the altitude cut) · Boussole */
export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={Colors.background}
      tintColor={Colors.accent}
      indicatorColor={Colors.surfaceRaised}
      labelStyle={{ default: { color: Colors.textSecondary }, selected: { color: Colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Globe</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="globe.europe.africa.fill" md="public" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="list">
        <NativeTabs.Trigger.Label>Liste</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet" md="list" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="compass">
        <NativeTabs.Trigger.Label>Boussole</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="location.north.line.fill" md="explore" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
