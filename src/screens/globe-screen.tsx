import { router, useIsFocused } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterChips, type ChipOption } from '@/components/filter-chips';
import { GlobeView, type GlobeHandle, type GlobeObject, type GlobeTrack } from '@/components/globe/globe-view';
import { PassCard } from '@/components/pass-card';
import { SegmentedControl } from '@/components/segmented-control';
import { ScreenHeader } from '@/components/screen-header';
import { StatusBanner } from '@/components/status-banner';
import { BottomTabInset, Colors, KindColors, Spacing } from '@/constants/theme';
import { useLiveFeeds, useSky, type ToggleableKind } from '@/context/sky-context';
import { useNow } from '@/hooks/use-now';
import { useSkyStatus } from '@/hooks/use-sky-status';
import { formatCoordinates } from '@/utils/geo';
import { groundTrack } from '@/utils/orbit';

/** Keeps the WebView light on low-end phones. */
const MAX_GLOBE_OBJECTS = 400;
/** Flight routes drawn on the main globe (closest planes); a plane's detail sheet always shows its own. */
const MAX_ROUTES_SHOWN = 12;

/** Camera presets: planes are only visible up close, geostationary satellites only from far away. */
const VIEWS = [
  { key: 'near', label: 'Autour de moi', heightKm: 1_500 },
  { key: 'leo', label: 'Orbites basses', heightKm: 14_000 },
  { key: 'all', label: 'Tout', heightKm: 110_000 },
] as const;
type ViewKey = (typeof VIEWS)[number]['key'];

export default function GlobeScreen() {
  const focused = useIsFocused();
  useLiveFeeds(['aircraft', 'iss'], focused);

  const sky = useSky();
  const { location, objects, visibleKinds, toggleKind, issPasses, clouds, reminders, orbitsStatus } = sky;
  const insets = useSafeAreaInsets();
  const status = useSkyStatus();
  const now = useNow(1000, focused);
  const globe = useRef<GlobeHandle>(null);
  const [view, setView] = useState<ViewKey>('near');

  // The ISS orbit is redrawn once a minute: 20 min behind it, 70 min ahead.
  const minute = Math.floor(now / 60_000);
  const issOrbit = sky.orbitFor('sat-25544');
  const tracks = useMemo<GlobeTrack[]>(() => {
    if (!issOrbit) return [];
    return [
      {
        id: 'iss-track',
        color: KindColors.iss,
        points: groundTrack(issOrbit.satrec, 20, 70, 1, new Date(minute * 60_000)),
      },
    ];
  }, [issOrbit, minute]);

  const globeObjects = useMemo<GlobeObject[]>(() => {
    const visible = objects.filter((o) => o.kind === 'iss' || visibleKinds[o.kind]);
    // Route lines only for the closest planes: around a big airport, 150 lines would be unreadable.
    const withRoute = new Set(
      visible
        .filter((o) => o.kind === 'aircraft' && o.route)
        .sort((a, b) => a.groundDistanceKm - b.groundDistanceKm)
        .slice(0, MAX_ROUTES_SHOWN)
        .map((o) => o.id),
    );
    return visible.slice(0, MAX_GLOBE_OBJECTS).map((o) => ({
      id: o.id,
      kind: o.kind,
      name: o.kind === 'iss' ? 'ISS' : o.name,
      latitude: o.latitude,
      longitude: o.longitude,
      altitudeKm: o.altitudeKm,
      headingDeg: o.headingDeg,
      speedKmh: o.speedKmh,
      updatedAt: o.updatedAt,
      route: withRoute.has(o.id) ? o.route : undefined,
    }));
  }, [objects, visibleKinds]);

  const counts = useMemo(() => {
    const c = { aircraft: 0, satellite: 0, debris: 0 };
    for (const o of objects) if (o.kind !== 'iss') c[o.kind] += 1;
    return c;
  }, [objects]);

  const chips: ChipOption<ToggleableKind>[] = [
    { value: 'aircraft', label: 'Avions', color: KindColors.aircraft, count: counts.aircraft },
    { value: 'satellite', label: 'Satellites', color: KindColors.satellite, count: counts.satellite },
    { value: 'debris', label: 'Débris', color: KindColors.debris, count: counts.debris },
  ];
  const selectedKinds = (Object.keys(visibleKinds) as ToggleableKind[]).filter((k) => visibleKinds[k]);

  const user = useMemo(
    () => (location ? { latitude: location.latitude, longitude: location.longitude } : null),
    [location],
  );

  const selectView = (key: ViewKey) => {
    setView(key);
    const preset = VIEWS.find((v) => v.key === key);
    if (preset) globe.current?.view(preset.heightKm);
  };

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Overhead"
        subtitle={location ? `${location.label} · ${formatCoordinates(location)}` : 'Recherche de ta position…'}
      />
      {status && (
        <View style={styles.banner}>
          <StatusBanner {...status} />
        </View>
      )}

      <View style={styles.globeWrapper}>
        <GlobeView
          ref={globe}
          style={styles.globe}
          user={user}
          objects={globeObjects}
          tracks={tracks}
          cameraHeightKm={VIEWS.find((v) => v.key === view)?.heightKm}
          onSelect={(id) => router.push({ pathname: '/object/[id]', params: { id } })}
        />
        <SegmentedControl
          style={styles.views}
          options={VIEWS.map((v) => ({ value: v.key, label: v.label }))}
          value={view}
          onChange={selectView}
        />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + BottomTabInset }]}>
        <FilterChips options={chips} selected={selectedKinds} onPress={toggleKind} />
        <View style={styles.passCard}>
          <PassCard
            compact
            name="l’ISS"
            pass={issPasses[0]}
            loading={orbitsStatus.state !== 'error' && issPasses.length === 0 && !!location}
            clouds={clouds}
            now={now}
            reminder={reminders['sat-25544']}
            onRemind={(pass) => sky.remind('sat-25544', 'L’ISS', pass)}
            onCancelReminder={() => sky.cancelRemind('sat-25544')}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  banner: {
    paddingBottom: Spacing.two,
  },
  globeWrapper: {
    flex: 1,
  },
  globe: {
    flex: 1,
  },
  views: {
    position: 'absolute',
    top: Spacing.three,
    alignSelf: 'center',
  },
  bottom: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
    backgroundColor: Colors.background,
  },
  passCard: {
    paddingHorizontal: Spacing.four,
  },
});
