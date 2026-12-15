import { useAssets } from 'expo-asset';
import { useFonts } from 'expo-font';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';

import { TabBar, TabBarHeight } from '@/components/TabBar/TabBar';
import { TabBarItem } from '@/components/TabBarItem/TabBarItem';
import { Colors } from '@/designSystem/abstracts/colors';
import { FontFiles } from '@/designSystem/base/fonts';
import { IconFiles } from '@/designSystem/base/icons';

SplashScreen.preventAutoHideAsync();
SystemUI.setBackgroundColorAsync(Colors.backgroundDarker);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FontFiles);
  const [iconAssets, iconError] = useAssets(Object.values(IconFiles));
  const [tabBarHeight, setTabBarHeight] = useState(0);
  const fontsReady = fontsLoaded || fontError !== null;
  const iconsReady = iconAssets !== undefined || iconError !== undefined;
  const ready = fontsReady && iconsReady;
  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);
  if (!ready) return null;
  return (
    <Tabs>
      <TabBarHeight value={tabBarHeight}>
        <TabSlot />
      </TabBarHeight>
      <TabList asChild>
        <TabBar onHeight={setTabBarHeight}>
          <TabTrigger name="globe" href="/" asChild>
            <TabBarItem label="Globe" icon="tabGlobe" />
          </TabTrigger>
          <TabTrigger name="overhead" href="/overhead" asChild>
            <TabBarItem label="Au-dessus" icon="tabOverhead" />
          </TabTrigger>
          <TabTrigger name="launches" href="/launches" asChild>
            <TabBarItem label="Lancements" icon="tabLaunches" />
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabBarItem label="Profil" icon="tabProfile" iconFrame="profile" />
          </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}
