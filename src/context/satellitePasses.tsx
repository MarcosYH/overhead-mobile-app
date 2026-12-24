import * as Location from 'expo-location';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { fetchSatellites } from '@/services/celestrak.service';
import type { ObserverLocation, SatellitePrediction } from '@/utils/satellite-predictions';
import type { Satellite } from '@/utils/satelliteParser';
import type { SatelliteGroup, SatelliteCategory } from '@/utils/satelliteCategories';
import { PASS_ELEVATION_DEGREES, predictSatellite } from '@/utils/satellite-predictions';
import { mockSatellites, USE_SATELLITES_MOCK } from '@/utils/satelliteMock';
import { SATELLITE_CATEGORIES } from '@/utils/satelliteCategories';

export type SatellitePass = {
  satellite: Satellite;
  category: SatelliteCategory;
  prediction: SatellitePrediction;
};

type PassesState = {
  passes: SatellitePass[];
  observer: ObserverLocation | null;
  error: string | null;
  loading: boolean;
};

type SatellitePassesValue = PassesState & {
  now: number;
  reload: () => void;
};

const PREDICTION_BATCH_SIZE = 20;
const INITIAL_STATE: PassesState = { passes: [], observer: null, error: null, loading: true };

const SatellitePassesContext = createContext<SatellitePassesValue | null>(null);

export function SatellitePassesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PassesState>(INITIAL_STATE);
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    const isActive = () => active;

    loadPasses(isActive)
      .then(({ passes, observer, calculatedAt }) => {
        if (!active) return;
        setNow(calculatedAt);
        setState({ passes, observer, error: null, loading: false });
      })
      .catch((error: unknown) => {
        if (active) setState({ ...INITIAL_STATE, error: getErrorMessage(error), loading: false });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  function reload() {
    setState(INITIAL_STATE);
    setReloadKey((key) => key + 1);
  }

  return <SatellitePassesContext value={{ ...state, now, reload }}>{children}</SatellitePassesContext>;
}

export function useSatellitePasses() {
  const value = use(SatellitePassesContext);
  if (!value) throw new Error('useSatellitePasses doit être utilisé dans SatellitePassesProvider.');
  return value;
}

async function loadPasses(isActive: () => boolean) {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error(
      'La localisation est nécessaire pour calculer les passages. Autorise-la dans les réglages de l’application.',
    );
  }

  const [groups, location] = await Promise.all([
    Promise.all(SATELLITE_CATEGORIES.map(({ group }) => loadSatellites(group))),
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
  ]);
  const observer = {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    altitudeMeters: location.coords.altitude,
  };
  const calculatedAt = Date.now();
  const objects = uniqueObjects(groups);
  const passes: SatellitePass[] = [];

  for (let start = 0; start < objects.length; start += PREDICTION_BATCH_SIZE) {
    objects.slice(start, start + PREDICTION_BATCH_SIZE).forEach(({ satellite, category }) => {
      passes.push({ satellite, category, prediction: getPrediction(satellite, observer, calculatedAt) });
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (!isActive()) break;
  }

  return { passes: passes.sort(byNextPass), observer, calculatedAt };
}

function loadSatellites(group: SatelliteGroup) {
  if (USE_SATELLITES_MOCK) return Promise.resolve(mockSatellites(group));
  return fetchSatellites(group).catch(() => mockSatellites(group));
}

function uniqueObjects(groups: Satellite[][]) {
  const objects = new Map<number, { satellite: Satellite; category: SatelliteCategory }>();
  groups.forEach((satellites, index) => {
    satellites.forEach((satellite) => {
      if (!objects.has(satellite.NORAD_CAT_ID)) {
        objects.set(satellite.NORAD_CAT_ID, { satellite, category: SATELLITE_CATEGORIES[index].category });
      }
    });
  });
  return Array.from(objects.values());
}

function byNextPass(first: SatellitePass, second: SatellitePass) {
  return passOrder(first) - passOrder(second);
}

function passOrder({ prediction }: SatellitePass) {
  if (prediction.error) return Number.MAX_SAFE_INTEGER;
  if ((prediction.elevation ?? -90) >= PASS_ELEVATION_DEGREES) return 0;
  return prediction.nextPassAt ?? Number.MAX_SAFE_INTEGER - 1;
}

function getPrediction(satellite: Satellite, observer: ObserverLocation, timestamp: number): SatellitePrediction {
  try {
    return predictSatellite(satellite, observer, timestamp);
  } catch (error: unknown) {
    return { altitudeKm: null, elevation: null, nextPassAt: null, error: getErrorMessage(error) };
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Impossible de charger les satellites.';
}
