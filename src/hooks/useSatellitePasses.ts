import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import { fetchSatellites, type Satellite } from '@/services/celestrak.service';
import { predictSatellite, type ObserverLocation, type SatellitePrediction } from '@/utils/satellite-predictions';

export type SatellitePass = {
  satellite: Satellite;
  prediction: SatellitePrediction;
};

export function useSatellitePasses() {
  const [passes, setPasses] = useState<SatellitePass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPasses() {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          throw new Error(
            'La localisation est nécessaire pour calculer les passages. Autorise-la dans les réglages de l’application.',
          );
        }

        const [satellites, location] = await Promise.all([
          fetchSatellites(),
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        ]);
        const calculatedAt = Date.now();
        const observer = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          altitudeMeters: location.coords.altitude,
        };
        const nextPasses = satellites.map((satellite: Satellite) => ({
          satellite,
          prediction: getPrediction(satellite, observer, calculatedAt),
        }));

        if (active) {
          setPasses(nextPasses);
          setNow(calculatedAt);
        }
      } catch (loadError: unknown) {
        if (active) setError(getErrorMessage(loadError, 'Impossible de charger les satellites.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPasses();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  function reload() {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return { passes, loading, error, now, reload };
}

function getPrediction(satellite: Satellite, observer: ObserverLocation, timestamp: number): SatellitePrediction {
  try {
    return predictSatellite(satellite, observer, timestamp);
  } catch (error: unknown) {
    return {
      altitudeKm: null,
      nextPassAt: null,
      error: getErrorMessage(error, 'Impossible de calculer les données orbitales.'),
    };
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
