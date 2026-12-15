import { Stack } from 'expo-router';

import { SatellitePassesProvider } from '@/context/satellitePasses';

export default function AuDessusLayout() {
  return (
    <SatellitePassesProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SatellitePassesProvider>
  );
}
