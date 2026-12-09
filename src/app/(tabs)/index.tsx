import { LinearGradient } from 'expo-linear-gradient';
import { router, useIsFocused } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  type GlobeHandle,
  type GlobeObject,
  type GlobeTrack,
  GlobeView,
  KindLegend,
  MapControls,
  type MapStyle,
  ObjectSheet,
} from '@/components';
import { useLiveFeeds, useSky } from '@/context';
import {
  type ChipOption,
  Colors,
  FilterChips,
  FiltersButton,
  FilterSection,
  FilterSheet,
  KindColors,
  Spacing,
  StatusBanner,
} from '@/design-system';
import { useNow, useSkyStatus } from '@/hooks';
import { ISS_NORAD_ID } from '@/services';
import type { ToggleableKind } from '@/types';
import { computePasses, countByKind, groundTrack, kindChips } from '@/utils';

/** Keeps the WebView light on low-end phones. */
const MAX_GLOBE_OBJECTS = 400;
const MAX_ROUTES_SHOWN = 6;
const ISS_ID = `sat-${ISS_NORAD_ID}`;

const VIEWS = [
  { value: 'near', label: 'Autour de moi', heightKm: 1_500 },
  { value: 'leo', label: 'Orbites basses', heightKm: 9_000 },
  { value: 'all', label: 'Tout', heightKm: 90_000 },
] as const;
const LOCATE_HEIGHT_KM = 1_500;
type ViewKey = (typeof VIEWS)[number]['value'];

const MAP_STYLES: ChipOption<MapStyle>[] = [
  { value: 'satellite', label: 'Satellite' },
  { value: 'map', label: 'Plan sombre' },
];

export default function GlobeScreen() {
  const focused = useIsFocused();
  useLiveFeeds(['aircraft', 'iss'], focused);

  const sky = useSky();
  const { location, objects, visibleKinds, toggleKind, issPasses, findObject, orbitFor } = sky;
  const insets = useSafeAreaInsets();
  const status = useSkyStatus();
  const now = useNow(1000, focused);
  const globe = useRef<GlobeHandle>(null);

  const [view, setView] = useState<ViewKey>('leo');
  const [mapStyle, setMapStyle] = useState<MapStyle>('satellite');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const viewHeight = VIEWS.find((v) => v.value === view)?.heightKm ?? 9_000;

  const minute = Math.floor(now / 60_000);
  const issOrbit = orbitFor(ISS_ID);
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
      route: withRoute.has(o.id) || o.id === selectedId ? o.route : undefined,
    }));
  }, [objects, visibleKinds, selectedId]);

  const counts = useMemo(() => countByKind(objects), [objects]);

  const user = useMemo(
    () => (location ? { latitude: location.latitude, longitude: location.longitude } : null),
    [location],
  );

  const selected = selectedId ? findObject(selectedId) : undefined;
  const selectedOrbit = selectedId ? orbitFor(selectedId) : undefined;
  const selectedPasses = useMemo(() => {
    if (!selectedId || selectedId === ISS_ID) return issPasses;
    if (!selectedOrbit || !location) return [];
    return computePasses(selectedOrbit.satrec, location, { hours: 48, maxPasses: 1 });
  }, [selectedId, selectedOrbit, location, issPasses]);
  const nextPass = selected?.kind === 'aircraft' ? undefined : selectedPasses.find((p) => p.end.getTime() > now);

  const selectedKinds = (Object.keys(visibleKinds) as ToggleableKind[]).filter((k) => visibleKinds[k]);

  return (
    <View style={styles.screen}>
      <GlobeView
        ref={globe}
        style={StyleSheet.absoluteFill}
        user={user}
        objects={globeObjects}
        tracks={tracks}
        focusId={selected ? (selectedId ?? undefined) : undefined}
        cameraHeightKm={viewHeight}
        mapStyle={mapStyle}
        onSelect={setSelectedId}
      />

      <LinearGradient
        colors={[Colors.background, 'rgba(23,28,48,0.75)', 'rgba(23,28,48,0)']}
        locations={[0, 0.55, 1]}
        style={[styles.scrim, { height: insets.top + 170 }]}
        pointerEvents="none"
      />
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]} pointerEvents="box-none">
        <FiltersButton onPress={() => setFiltersOpen(true)} />
        <KindLegend counts={counts} visible={visibleKinds} onToggle={toggleKind} />
      </View>

      <MapControls
        style={{ ...styles.controls, top: insets.top + 90 }}
        onLocate={() => {
          setView('near');
          globe.current?.view(LOCATE_HEIGHT_KM);
        }}
        onZoom={(factor) => globe.current?.zoom(factor)}
      />

      {status && !selected && (
        <View style={styles.banner} pointerEvents="none">
          <StatusBanner {...status} />
        </View>
      )}

      {selected && (
        <View style={styles.sheet}>
          <ObjectSheet
            object={selected}
            nextPass={nextPass}
            now={now}
            onClose={() => setSelectedId(null)}
            onOpen={() => router.push({ pathname: '/object/[id]', params: { id: selected.id } })}
          />
        </View>
      )}

      <FilterSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)}>
        <FilterSection title="Objets affichés">
          <FilterChips options={kindChips(counts)} selected={selectedKinds} onPress={toggleKind} />
        </FilterSection>
        <FilterSection title="Vue">
          <FilterChips
            options={VIEWS.map((v) => ({ value: v.value, label: v.label }))}
            selected={[view]}
            onPress={(value) => {
              setView(value);
              const preset = VIEWS.find((v) => v.value === value);
              if (preset) globe.current?.view(preset.heightKm);
            }}
          />
        </FilterSection>
        <FilterSection title="Fond de carte">
          <FilterChips options={MAP_STYLES} selected={[mapStyle]} onPress={setMapStyle} />
        </FilterSection>
      </FilterSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.six,
  },
  controls: {
    position: 'absolute',
    left: 29,
  },
  banner: {
    position: 'absolute',
    left: Spacing.five,
    right: Spacing.five,
    bottom: Spacing.four,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
