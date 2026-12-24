import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

export type CurrentPlace = {
  name: string | null;
  latitude: number;
  longitude: number;
  altitude: number | null;
};


type PlaceState = {
  place: CurrentPlace | null;
  error: string | null;
};

export function useCurrentPlace() {
  const [state, setState] = useState<PlaceState>({ place: null, error: null });

  useEffect(() => {
    let active = true;

    loadPlace()
      .then((place) => {
        if (active) setState({ place, error: null });
      })
      .catch((error: unknown) => {
        if (active) setState({ place: null, error: error instanceof Error ? error.message : 'Position indisponible' });
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}

async function loadPlace(): Promise<CurrentPlace> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') throw new Error('Position non autorisée');

  const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const [address] = Platform.OS === 'web' ? [] : await Location.reverseGeocodeAsync(coords).catch(() => []);
  const name = [address?.city, address?.country].filter(Boolean).join(', ') || null;

  return { name, latitude: coords.latitude, longitude: coords.longitude, altitude: coords.altitude };
}
