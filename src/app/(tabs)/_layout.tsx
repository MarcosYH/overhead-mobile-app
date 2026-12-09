import { Tabs } from 'expo-router/js-tabs';

import { Colors, TabBar } from '@/design-system';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      backBehavior="history"
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Colors.background } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="list" />
      <Tabs.Screen name="launches" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="object/[id]" options={{ href: null }} />
    </Tabs>
  );
}
