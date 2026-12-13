import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

import {
  fetchSatellites,
  type Satellite,
  type SatelliteGroup,
} from '@/services/celestrak.service';
import { predictSatellite, type ObserverLocation, type SatellitePrediction } from '@/utils/satellite-predictions';

const PREDICTION_BATCH_SIZE = 20;

export type SatellitePass = {
  satellite: Satellite;
  prediction: SatellitePrediction;
};

type SatellitePassResult = {
  requestKey: string;
  passes: SatellitePass[];
  error: string | null;
};

export function useSatellitePasses(groups: SatelliteGroup[]) {
  const [result, setResult] = useState<SatellitePassResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(0);
  const requestKey = JSON.stringify([groups, reloadKey]);
  const currentResult = result?.requestKey === requestKey ? result : null;
  const loading = currentResult === null;
  const passes = currentResult?.passes ?? [];
  const error = currentResult?.error ?? null;

  useEffect(() => {
    let active = true;

    async function loadPasses() {
      try {
        if (groups.length === 0) {
          if (active) setResult({ requestKey, passes: [], error: null });
          return;
        }

        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
          throw new Error(
            'La localisation est nécessaire pour calculer les passages. Autorise-la dans les réglages de l’application.',
          );
        }

        const [satelliteGroups, location] = await Promise.all([
          Promise.all(groups.map((group) => fetchSatellites(group))),
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        ]);
        if (!active) return;

        const satellitesById = new Map<number, Satellite>();
        satelliteGroups.flat().forEach((satellite) => {
          satellitesById.set(satellite.NORAD_CAT_ID, satellite);
        });
        const satellites = Array.from(satellitesById.values());
        const calculatedAt = Date.now();
        const observer = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          altitudeMeters: location.coords.altitude,
        };
        const nextPasses: SatellitePass[] = [];

        for (let start = 0; start < satellites.length; start += PREDICTION_BATCH_SIZE) {
          const batch = satellites.slice(start, start + PREDICTION_BATCH_SIZE);
          batch.forEach((satellite) => {
            nextPasses.push({
              satellite,
              prediction: getPrediction(satellite, observer, calculatedAt),
            });
          });

          if (start + PREDICTION_BATCH_SIZE < satellites.length) {
            await new Promise<void>((resolve) => setTimeout(resolve, 0));
            if (!active) return;
          }
        }

        if (active) {
          nextPasses.sort((first, second) => {
            const firstPass = first.prediction.nextPassAt;
            const secondPass = second.prediction.nextPassAt;

            if (firstPass === null && secondPass === null) {
              return first.satellite.NORAD_CAT_ID - second.satellite.NORAD_CAT_ID;
            }
            if (firstPass === null) return 1;
            if (secondPass === null) return -1;
            return firstPass - secondPass;
          });
          setNow(calculatedAt);
          setResult({ requestKey, passes: nextPasses, error: null });
        }
      } catch (loadError: unknown) {
        if (active) {
          setResult({
            requestKey,
            passes: [],
            error: getErrorMessage(loadError, 'Impossible de charger les satellites.'),
          });
        }
      }
    }

    loadPasses();
    return () => {
      active = false;
    };
  }, [groups, reloadKey, requestKey]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  function reload() {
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
