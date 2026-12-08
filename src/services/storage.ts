import AsyncStorage from '@react-native-async-storage/async-storage';

/** Small typed wrapper around AsyncStorage: JSON in, JSON out, never throws. */
export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the app keeps working without the cache.
  }
}

export async function removeKeys(keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch {
    // ignore
  }
}

export const StorageKeys = {
  favorites: 'overhead:favorites',
  reminders: 'overhead:reminders',
  manualLocation: 'overhead:manual-location',
  visibleKinds: 'overhead:visible-kinds',
  planeAlerts: 'overhead:plane-alerts',
  orbitsMeta: (group: string) => `overhead:orbits:${group}:meta`,
  orbitsBlocked: (group: string) => `overhead:orbits:${group}:blocked`,
  orbitsChunk: (group: string, index: number) => `overhead:orbits:${group}:${index}`,
} as const;
