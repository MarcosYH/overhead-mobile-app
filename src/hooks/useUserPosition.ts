import {
  getCurrentPositionAsync,
  getLastKnownPositionAsync,
  useForegroundPermissions,
} from 'expo-location';

export function useUserPosition() {
  const [permission, requestPermission] = useForegroundPermissions({ request: true });
  return async function findPosition() {
    const granted = permission?.granted || (await requestPermission()).granted;
    return granted ? readPosition() : null;
  };
}

async function readPosition() {
  const position =
    (await getCurrentPositionAsync().catch(() => null)) ?? (await getLastKnownPositionAsync());
  return position?.coords ?? null;
}
