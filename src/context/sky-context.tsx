import * as Location from 'expo-location';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, Platform } from 'react-native';
import type { OMMJsonObject, SatRec } from 'satellite.js';

import { loadGroup, ORBIT_GROUPS, type OrbitGroup } from '@/services/celestrak';
import { HttpError, isNetworkError } from '@/services/http';
import { fetchIssPosition, ISS_NORAD_ID, type IssPosition } from '@/services/iss';
import {
  cancelReminder,
  loadReminders,
  ensurePermission,
  notifyNow,
  saveReminders,
  schedulePassReminder,
  type Reminders,
} from '@/services/notifications';
import { fetchAircraft } from '@/services/opensky';
import { fetchRoute, isPlausibleRoute } from '@/services/routes';
import { readJson, removeKeys, StorageKeys, writeJson } from '@/services/storage';
import { fetchCloudCover, type CloudForecast } from '@/services/weather';
import type { FlightRoute, LoadState, ObjectKind, Pass, SkyObject, UserLocation } from '@/types/sky';
import { closestApproach } from '@/utils/approach';
import { formatAltitude } from '@/utils/format';
import { cardinalName, distanceKm } from '@/utils/geo';
import {
  computePasses,
  lookAnglesAt,
  lookAnglesTo,
  positionAt,
  toOrbitRecord,
  visibleFrom,
} from '@/utils/orbit';

/** Satellites lower than this above the horizon are not "above me". */
export const MIN_ELEVATION_DEG = 10;
const AIRCRAFT_REFRESH_MS = 30_000;
/** Plane alert: a plane passing within this ground distance of the user… */
export const PLANE_ALERT_RADIUS_KM = 5;
/** …in the next minutes (planes are refreshed every 30 s). */
const PLANE_ALERT_HORIZON_S = 180;
/** The same plane is not announced twice within this delay. */
const PLANE_ALERT_COOLDOWN_MS = 20 * 60_000;
const ISS_REFRESH_MS = 5_000;
const SATELLITES_REFRESH_MS = 10_000;
const WEATHER_REFRESH_MS = 30 * 60_000;
/** New flight routes looked up per refresh (adsbdb is a free community service). */
const MAX_ROUTE_LOOKUPS = 20;
export const AIRCRAFT_WEB_UNAVAILABLE = 'non disponibles dans la version web (OpenSky bloque les navigateurs)';

export type OrbitEntry = {
  id: string;
  noradId: number;
  name: string;
  intlDesignator?: string;
  group: OrbitGroup;
  omm: OMMJsonObject;
  satrec: SatRec;
};

export type ToggleableKind = Exclude<ObjectKind, 'iss'>;
export type VisibleKinds = Record<ToggleableKind, boolean>;
export type LiveChannel = 'aircraft' | 'iss';

type FeedStatus = {
  state: LoadState;
  updatedAt: number | null;
  error: string | null;
};

type OrbitsStatus = FeedStatus & {
  /** Some groups come from an old cache because the download failed */
  stale: boolean;
  count: number;
};

export type LocationStatus = 'pending' | 'ready' | 'denied' | 'error';

type SkyContextValue = {
  location: UserLocation | null;
  locationStatus: LocationStatus;
  requestGpsLocation: () => Promise<void>;
  setManualLocation: (location: UserLocation) => void;

  /** ISS + nearby planes + satellites/debris above the horizon */
  objects: SkyObject[];
  iss: SkyObject | null;
  issPasses: Pass[];
  aircraftStatus: FeedStatus;
  issStatus: FeedStatus;
  orbitsStatus: OrbitsStatus;
  clouds: CloudForecast | null;
  /** True when the last network calls failed: the app shows cached data */
  offline: boolean;

  findObject: (id: string) => SkyObject | undefined;
  orbitFor: (id: string) => OrbitEntry | undefined;
  refresh: () => Promise<void>;
  /** Starts the polling of a live feed while a screen is focused (returns the cleanup). */
  subscribe: (channels: LiveChannel[]) => () => void;

  visibleKinds: VisibleKinds;
  toggleKind: (kind: ToggleableKind) => void;

  /** Notification when a plane is about to pass right above the user (app open) */
  planeAlerts: boolean;
  /** Returns an error message when the notification permission is refused */
  setPlaneAlerts: (enabled: boolean) => Promise<string | null>;

  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;

  reminders: Reminders;
  remind: (id: string, name: string, pass: Pass) => Promise<string | null>;
  cancelRemind: (id: string) => Promise<void>;
};

const SkyContext = createContext<SkyContextValue | null>(null);

const idle: FeedStatus = { state: 'idle', updatedAt: null, error: null };

function stationOwner(name: string): string | undefined {
  if (/^ISS\b/.test(name)) return 'International (NASA, Roscosmos, ESA, JAXA, ASC)';
  if (/CSS|TIANHE|WENTIAN|MENGTIAN|SHENZHOU|TIANZHOU/.test(name)) return 'Chine';
  if (/SOYUZ|PROGRESS/.test(name)) return 'Russie';
  if (/DRAGON|CYGNUS|STARLINER/.test(name)) return 'États-Unis';
  return undefined;
}

function toEntries(group: OrbitGroup, records: OMMJsonObject[]): OrbitEntry[] {
  const entries: OrbitEntry[] = [];
  for (const omm of records) {
    const record = toOrbitRecord(omm);
    if (!record) continue;
    const noradId = Number(omm.NORAD_CAT_ID);
    entries.push({
      id: `sat-${noradId}`,
      noradId,
      name: String(omm.OBJECT_NAME).trim(),
      intlDesignator: omm.OBJECT_ID ? String(omm.OBJECT_ID) : undefined,
      group,
      omm,
      satrec: record.satrec,
    });
  }
  return entries;
}

function entryToObject(
  entry: OrbitEntry,
  state: { latitude: number; longitude: number; altitudeKm: number; speedKmh: number },
  look: { azimuthDeg: number; elevationDeg: number },
  location: UserLocation,
  now: number,
): SkyObject {
  const isIss = entry.noradId === ISS_NORAD_ID;
  return {
    id: entry.id,
    kind: isIss ? 'iss' : entry.group.kind,
    name: isIss ? 'ISS (ZARYA)' : entry.name,
    latitude: state.latitude,
    longitude: state.longitude,
    altitudeKm: state.altitudeKm,
    speedKmh: state.speedKmh,
    groundDistanceKm: distanceKm(location, state),
    elevationDeg: look.elevationDeg,
    azimuthDeg: look.azimuthDeg,
    country: entry.group.owner ?? (entry.group.id === 'stations' ? stationOwner(entry.name) : undefined),
    noradId: entry.noradId,
    intlDesignator: entry.intlDesignator,
    group: entry.group.label,
    updatedAt: now,
  };
}

function issFromLive(live: IssPosition, location: UserLocation): SkyObject {
  const look = lookAnglesTo(live, location);
  return {
    id: `sat-${ISS_NORAD_ID}`,
    kind: 'iss',
    name: 'ISS (ZARYA)',
    latitude: live.latitude,
    longitude: live.longitude,
    altitudeKm: live.altitudeKm,
    speedKmh: live.speedKmh,
    groundDistanceKm: distanceKm(location, live),
    elevationDeg: look.elevationDeg,
    azimuthDeg: look.azimuthDeg,
    country: 'International (NASA, Roscosmos, ESA, JAXA, ASC)',
    noradId: ISS_NORAD_ID,
    intlDesignator: '1998-067A',
    group: 'Stations spatiales',
    updatedAt: live.updatedAt,
  };
}

function errorMessage(error: unknown): string {
  if (isNetworkError(error)) return 'Pas de connexion';
  if (error instanceof HttpError && error.status === 429) return 'quota du jour atteint';
  if (error instanceof HttpError && error.status === 401) return 'identifiants refusés';
  return error instanceof Error ? error.message : String(error);
}

export function SkyProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('pending');

  const [orbits, setOrbits] = useState<OrbitEntry[]>([]);
  const [orbitsStatus, setOrbitsStatus] = useState<OrbitsStatus>({ ...idle, stale: false, count: 0 });
  const [satellites, setSatellites] = useState<SkyObject[]>([]);

  const [aircraft, setAircraft] = useState<SkyObject[]>([]);
  /** Callsign → route (null = unknown), from adsbdb */
  const [routes, setRoutes] = useState<Record<string, FlightRoute | null>>({});
  const [aircraftStatus, setAircraftStatus] = useState<FeedStatus>(idle);

  const [liveIss, setLiveIss] = useState<IssPosition | null>(null);
  const [issStatus, setIssStatus] = useState<FeedStatus>(idle);
  const [issPasses, setIssPasses] = useState<Pass[]>([]);
  const [clouds, setClouds] = useState<CloudForecast | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [visibleKinds, setVisibleKinds] = useState<VisibleKinds>({
    aircraft: true,
    satellite: true,
    debris: true,
  });
  const [favorites, setFavorites] = useState<string[]>([]);
  const [planeAlerts, setPlaneAlertsState] = useState(false);
  const alertedPlanes = useRef(new Map<string, number>());
  const [reminders, setReminders] = useState<Reminders>({});

  const [subscribers, setSubscribers] = useState<Record<LiveChannel, number>>({ aircraft: 0, iss: 0 });
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  const orbitsById = useMemo(() => new Map(orbits.map((o) => [o.id, o])), [orbits]);
  const issOrbit = orbitsById.get(`sat-${ISS_NORAD_ID}`);

  // ---------- Position ----------

  const requestGpsLocation = useCallback(async () => {
    await removeKeys([StorageKeys.manualLocation]);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationStatus('denied');
        return;
      }
      setLocationStatus('pending');
      const toLocation = (coords: { latitude: number; longitude: number }, label: string): UserLocation => ({
        latitude: coords.latitude,
        longitude: coords.longitude,
        label,
        source: 'gps',
      });

      // Last known position first: instant, then the precise one.
      const last = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000 });
      if (last) setLocation(toLocation(last.coords, 'Ma position'));

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      let label = 'Ma position';
      try {
        const [place] = await Location.reverseGeocodeAsync(current.coords);
        label = place?.city ?? place?.subregion ?? place?.region ?? label;
      } catch {
        // Geocoding is optional (rate limited, needs network).
      }
      setLocation(toLocation(current.coords, label));
      setLocationStatus('ready');
    } catch (error) {
      console.warn('[location]', error);
      setLocationStatus((status) => (status === 'ready' ? status : 'error'));
    }
  }, []);

  const setManualLocation = useCallback((manual: UserLocation) => {
    const value = { ...manual, source: 'manual' as const };
    setLocation(value);
    setLocationStatus('ready');
    void writeJson(StorageKeys.manualLocation, value);
  }, []);

  // Initial load: saved preferences, then GPS (unless the user picked a city before).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [manual, savedKinds, savedFavorites, savedReminders, savedPlaneAlerts] = await Promise.all([
        readJson<UserLocation>(StorageKeys.manualLocation),
        readJson<VisibleKinds>(StorageKeys.visibleKinds),
        readJson<string[]>(StorageKeys.favorites),
        loadReminders(),
        readJson<boolean>(StorageKeys.planeAlerts),
      ]);
      if (cancelled) return;
      if (savedPlaneAlerts) setPlaneAlertsState(true);
      if (savedKinds) setVisibleKinds(savedKinds);
      if (savedFavorites) setFavorites(savedFavorites);
      setReminders(savedReminders);
      if (manual) {
        setLocation(manual);
        setLocationStatus('ready');
      } else {
        await requestGpsLocation();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requestGpsLocation]);

  // ---------- App state (no polling in the background) ----------

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  // ---------- Orbits (CelesTrak, once a day) ----------

  const loadOrbits = useCallback(async () => {
    setOrbitsStatus((s) => ({ ...s, state: 'loading', error: null }));
    const results = await Promise.all(ORBIT_GROUPS.map((group) => loadGroup(group)));
    const byId = new Map<string, OrbitEntry>();
    let stale = false;
    let oldest: number | null = null;
    for (const result of results) {
      if (!result) continue;
      stale ||= result.stale;
      oldest = oldest === null ? result.fetchedAt : Math.min(oldest, result.fetchedAt);
      for (const entry of toEntries(result.group, result.records)) {
        if (!byId.has(entry.id)) byId.set(entry.id, entry);
      }
    }
    const entries = [...byId.values()];
    setOrbits(entries);
    setOrbitsStatus({
      state: entries.length > 0 ? 'ready' : 'error',
      updatedAt: oldest,
      error: entries.length > 0 ? null : 'Impossible de charger les orbites (CelesTrak).',
      stale,
      count: entries.length,
    });
  }, []);

  useEffect(() => {
    // Deferred so the first frame is not blocked by the cache parsing.
    const timer = setTimeout(() => void loadOrbits(), 0);
    return () => clearTimeout(timer);
  }, [loadOrbits]);

  // ---------- Satellites positions (computed on the phone) ----------

  useEffect(() => {
    if (!location || orbits.length === 0 || !appActive) return;
    const compute = () => {
      const date = new Date();
      const visible = visibleFrom(orbits, location, date, MIN_ELEVATION_DEG);
      setSatellites(
        visible.map(({ item, state, look }) => entryToObject(item, state, look, location, date.getTime())),
      );
      setNow(date.getTime());
    };
    const first = setTimeout(compute, 0);
    const interval = setInterval(compute, SATELLITES_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [location, orbits, appActive]);

  // ---------- Next ISS passes ----------

  useEffect(() => {
    if (!location || !issOrbit) return;
    const timer = setTimeout(() => {
      setIssPasses(computePasses(issOrbit.satrec, location, { hours: 72, maxPasses: 6 }));
    }, 50);
    return () => clearTimeout(timer);
  }, [location, issOrbit]);

  // Drop passes that are over (checked with the satellites tick).
  const upcomingPasses = useMemo(() => issPasses.filter((p) => p.end.getTime() > now), [issPasses, now]);

  // ---------- Planes (OpenSky) ----------

  const loadAircraft = useCallback(async () => {
    if (!location) return;
    if (Platform.OS === 'web') {
      // OpenSky only allows its own website in browsers (CORS): planes need the mobile app.
      setAircraftStatus({ state: 'error', updatedAt: null, error: AIRCRAFT_WEB_UNAVAILABLE });
      return;
    }
    setAircraftStatus((s) => ({ ...s, state: 'loading' }));
    try {
      setAircraft(await fetchAircraft(location));
      setAircraftStatus({ state: 'ready', updatedAt: Date.now(), error: null });
    } catch (error) {
      setAircraftStatus((s) => ({ ...s, state: 'error', error: errorMessage(error) }));
    }
  }, [location]);

  // Planes are refreshed every 30 s, only while a screen showing them is open (OpenSky quota).
  useEffect(() => {
    if (!location || subscribers.aircraft === 0 || !appActive) return;
    const first = setTimeout(() => void loadAircraft(), 0);
    const interval = setInterval(() => void loadAircraft(), AIRCRAFT_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [location, subscribers.aircraft, appActive, loadAircraft]);

  // Routes of the planes around (departure / arrival), fetched once per callsign, a few at a time.
  useEffect(() => {
    const missing = [
      ...new Set(aircraft.map((p) => p.callsign).filter((c): c is string => !!c && !(c in routes))),
    ].slice(0, MAX_ROUTE_LOOKUPS);
    if (missing.length === 0) return;
    let cancelled = false;
    (async () => {
      for (let i = 0; i < missing.length && !cancelled; i += 4) {
        const batch = missing.slice(i, i + 4);
        const results = await Promise.all(batch.map((callsign) => fetchRoute(callsign)));
        if (cancelled) return;
        setRoutes((current) => {
          const next = { ...current };
          batch.forEach((callsign, j) => {
            next[callsign] = results[j];
          });
          return next;
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [aircraft, routes]);

  // ---------- ISS live position (wheretheiss.at) ----------

  const loadIss = useCallback(async () => {
    try {
      setLiveIss(await fetchIssPosition());
      setIssStatus({ state: 'ready', updatedAt: Date.now(), error: null });
    } catch (error) {
      setIssStatus((s) => ({ ...s, state: 'error', error: errorMessage(error) }));
    }
  }, []);

  useEffect(() => {
    if (subscribers.iss === 0 || !appActive) return;
    const first = setTimeout(() => void loadIss(), 0);
    const interval = setInterval(() => void loadIss(), ISS_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [subscribers.iss, appActive, loadIss]);

  // ---------- Clouds (Open-Meteo) ----------

  const loadClouds = useCallback(async () => {
    if (!location) return;
    try {
      setClouds(await fetchCloudCover(location));
    } catch (error) {
      console.warn('[weather]', error);
    }
  }, [location]);

  useEffect(() => {
    if (!location || !appActive) return;
    const first = setTimeout(() => void loadClouds(), 0);
    const interval = setInterval(() => void loadClouds(), WEATHER_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [location, appActive, loadClouds]);

  // ---------- Derived data ----------

  const iss = useMemo<SkyObject | null>(() => {
    if (!location) return null;
    // Live position when fresh, otherwise computed from the orbit.
    if (liveIss && now - liveIss.updatedAt < 60_000) return issFromLive(liveIss, location);
    if (!issOrbit) return liveIss ? issFromLive(liveIss, location) : null;
    const date = new Date(now);
    const state = positionAt(issOrbit.satrec, date);
    const look = lookAnglesAt(issOrbit.satrec, location, date);
    return state && look ? entryToObject(issOrbit, state, look, location, now) : null;
  }, [location, liveIss, issOrbit, now]);

  const objects = useMemo(() => {
    const list: SkyObject[] = [];
    if (iss) list.push(iss);
    for (const plane of aircraft) {
      const route = plane.callsign ? routes[plane.callsign] : undefined;
      list.push(route && isPlausibleRoute(plane, route) ? { ...plane, route } : plane);
    }
    for (const satellite of satellites) if (satellite.kind !== 'iss') list.push(satellite);
    return list;
  }, [iss, aircraft, routes, satellites]);

  const objectsById = useMemo(() => new Map(objects.map((o) => [o.id, o])), [objects]);

  const findObject = useCallback(
    (id: string): SkyObject | undefined => {
      const found = objectsById.get(id);
      if (found || !location) return found;
      // A satellite below the horizon (e.g. a favourite): compute its position now.
      const orbit = orbitsById.get(id);
      if (!orbit) return undefined;
      const date = new Date();
      const state = positionAt(orbit.satrec, date);
      const look = lookAnglesAt(orbit.satrec, location, date);
      return state && look ? entryToObject(orbit, state, look, location, date.getTime()) : undefined;
    },
    [objectsById, orbitsById, location],
  );

  const orbitFor = useCallback((id: string) => orbitsById.get(id), [orbitsById]);

  const offline =
    (aircraftStatus.error === 'Pas de connexion' || issStatus.error === 'Pas de connexion') &&
    orbitsStatus.state !== 'loading';

  const refresh = useCallback(async () => {
    await Promise.all([loadAircraft(), loadIss(), loadClouds()]);
    if (orbitsStatus.state === 'error' || orbitsStatus.stale) await loadOrbits();
  }, [loadAircraft, loadIss, loadClouds, loadOrbits, orbitsStatus.state, orbitsStatus.stale]);

  const subscribe = useCallback((channels: LiveChannel[]) => {
    setSubscribers((current) => {
      const next = { ...current };
      for (const channel of channels) next[channel] += 1;
      return next;
    });
    return () =>
      setSubscribers((current) => {
        const next = { ...current };
        for (const channel of channels) next[channel] = Math.max(0, next[channel] - 1);
        return next;
      });
  }, []);

  // ---------- Plane alert ----------

  // While the alert is on, planes keep being refreshed (app open only: no background polling).
  useEffect(() => {
    if (!planeAlerts || Platform.OS === 'web') return;
    return subscribe(['aircraft']);
  }, [planeAlerts, subscribe]);

  // Every new batch of planes: announce those about to fly right above the user.
  useEffect(() => {
    if (!planeAlerts || !location || !appActive) return;
    const now = Date.now();
    for (const plane of aircraft) {
      const approach = closestApproach(plane, location, PLANE_ALERT_HORIZON_S);
      if (!approach || approach.distanceKm > PLANE_ALERT_RADIUS_KM) continue;
      const last = alertedPlanes.current.get(plane.id);
      if (last && now - last < PLANE_ALERT_COOLDOWN_MS) continue;
      alertedPlanes.current.set(plane.id, now);

      // Positions are a few seconds old: count from the measurement time.
      const seconds = approach.inSeconds - (now - plane.updatedAt) / 1000;
      const when = seconds < 20 ? 'En ce moment' : `Dans ${Math.max(1, Math.round(seconds / 60))} min`;
      void notifyNow(
        `Avion au-dessus de toi : ${plane.name}`,
        `${when}, à ${formatAltitude(plane.altitudeKm)} d’altitude. Regarde vers ${cardinalName(approach.azimuthDeg)}, ${Math.round(approach.elevationDeg)}° au-dessus de l’horizon.${plane.country ? ` (${plane.country})` : ''}`,
      );
    }
  }, [aircraft, planeAlerts, location, appActive]);

  const setPlaneAlerts = useCallback(async (enabled: boolean) => {
    if (enabled) {
      if (Platform.OS === 'web') return 'Les avions ne sont pas disponibles dans la version web.';
      if (!(await ensurePermission())) return 'Autorise les notifications dans les réglages du téléphone.';
    }
    setPlaneAlertsState(enabled);
    await writeJson(StorageKeys.planeAlerts, enabled);
    return null;
  }, []);

  // ---------- Preferences ----------

  const toggleKind = useCallback((kind: ToggleableKind) => {
    setVisibleKinds((current) => {
      const next = { ...current, [kind]: !current[kind] };
      void writeJson(StorageKeys.visibleKinds, next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((f) => f !== id) : [...current, id];
      void writeJson(StorageKeys.favorites, next);
      return next;
    });
  }, []);

  const remind = useCallback(
    async (id: string, name: string, pass: Pass) => {
      const result = await schedulePassReminder(name, pass);
      if (!result.ok) return result.reason;
      const previous = reminders[id];
      if (previous) await cancelReminder(previous);
      const next = { ...reminders, [id]: result.reminder };
      setReminders(next);
      await saveReminders(next);
      return null;
    },
    [reminders],
  );

  const cancelRemind = useCallback(
    async (id: string) => {
      const reminder = reminders[id];
      if (!reminder) return;
      await cancelReminder(reminder);
      const next = { ...reminders };
      delete next[id];
      setReminders(next);
      await saveReminders(next);
    },
    [reminders],
  );

  const value: SkyContextValue = {
    location,
    locationStatus,
    requestGpsLocation,
    setManualLocation,
    objects,
    iss,
    issPasses: upcomingPasses,
    aircraftStatus,
    issStatus,
    orbitsStatus,
    clouds,
    offline,
    findObject,
    orbitFor,
    refresh,
    subscribe,
    visibleKinds,
    toggleKind,
    planeAlerts,
    setPlaneAlerts,
    favorites,
    isFavorite,
    toggleFavorite,
    reminders,
    remind,
    cancelRemind,
  };

  return <SkyContext.Provider value={value}>{children}</SkyContext.Provider>;
}

export function useSky(): SkyContextValue {
  const context = useContext(SkyContext);
  if (!context) throw new Error('useSky must be used inside <SkyProvider>');
  return context;
}

/** Keeps the given live feeds refreshing while the calling screen is focused. */
export function useLiveFeeds(channels: LiveChannel[], focused: boolean) {
  const { subscribe } = useSky();
  const key = channels.join(',');
  useEffect(() => {
    if (!focused) return;
    return subscribe(key.split(',') as LiveChannel[]);
  }, [focused, key, subscribe]);
}
