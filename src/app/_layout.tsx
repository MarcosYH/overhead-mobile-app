import { DarkTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';
import { SkyProvider } from '@/context/sky-context';
import { configureNotifications } from '@/services/notifications';

configureNotifications();

const theme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.accent,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.border,
  },
};

/**
 * Root stack: the 4 tabs, plus the detail sheet (pushed over the tabs with the object id)
 * and the Infos screen (opened from the header button).
 */
export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <SkyProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.background },
            headerTintColor: Colors.text,
            contentStyle: { backgroundColor: Colors.background },
            headerBackButtonDisplayMode: 'minimal',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="object/[id]" options={{ title: '' }} />
          <Stack.Screen name="info" options={{ title: 'Infos', presentation: 'modal' }} />
        </Stack>
      </SkyProvider>
    </ThemeProvider>
  );
}
