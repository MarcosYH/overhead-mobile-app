import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { type GlobeTrack, GlobeView, PassCard } from '@/components';
import { useLiveFeeds, useSky } from '@/context';
import { BackButton, Colors, DataRows, Icon, KindColors, ScreenHeader, Spacing, Type } from '@/design-system';
import { useNow } from '@/hooks';
import { ISS_NORAD_ID } from '@/services';
import type { SkyObject } from '@/types';
import {
  cardinalName,
  cardinalShort,
  computePasses,
  distanceKm,
  formatAgo,
  formatAltitude,
  formatDistance,
  formatNumber,
  formatSpeed,
  groundTrack,
  KindLabels,
  launchYear,
  orbitalPeriodMinutes,
} from '@/utils';

function cameraHeightFor(object: SkyObject): number {
  if (object.kind === 'aircraft') return 900;
  if (object.altitudeKm > 30_000) return 90_000;
  if (object.altitudeKm > 2_000) return 45_000;
  return 9_000;
}

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const focused = useIsFocused();
  useLiveFeeds(['aircraft', 'iss'], focused);

  const sky = useSky();
  const { location, findObject, orbitFor, isFavorite, toggleFavorite, reminders, clouds } = sky;
  const now = useNow(1000, focused);

  const object = findObject(id);
  const orbit = orbitFor(id);
  const isIss = orbit?.noradId === ISS_NORAD_ID || object?.kind === 'iss';
  const favorite = isFavorite(id);
  const isGeo = (object?.altitudeKm ?? 0) > 30_000;

  const minute = Math.floor(now / 60_000);
  const kind = object?.kind;
  const tracks = useMemo<GlobeTrack[]>(() => {
    if (!orbit || !kind) return [];
    const period = orbitalPeriodMinutes(orbit.omm);
    const step = Math.max(1, Math.round(period / 120));
    return [
      {
        id: 'orbit',
        color: KindColors[kind],
        points: groundTrack(orbit.satrec, period / 2, period / 2, step, new Date(minute * 60_000)),
      },
    ];
  }, [orbit, kind, minute]);

  const passes = useMemo(() => {
    if (isIss) return sky.issPasses;
    if (!orbit || !location || isGeo) return [];
    return computePasses(orbit.satrec, location, { hours: 72, maxPasses: 3 });
  }, [isIss, sky.issPasses, orbit, location, isGeo]);
  const nextPass = passes.find((p) => p.end.getTime() > now);

  const globeObjects = useMemo(
    () =>
      object
        ? [
            {
              id: object.id,
              kind: object.kind,
              name: object.kind === 'iss' ? 'ISS' : object.name,
              latitude: object.latitude,
              longitude: object.longitude,
              altitudeKm: object.altitudeKm,
              headingDeg: object.headingDeg,
              speedKmh: object.speedKmh,
              updatedAt: object.updatedAt,
              route: object.route,
            },
          ]
        : [],
    [object],
  );
  const user = useMemo(
    () => (location ? { latitude: location.latitude, longitude: location.longitude } : null),
    [location],
  );

  const goBack = () => (router.canGoBack() ? router.back() : router.navigate('/list'));
  const star = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      hitSlop={12}
      onPress={() => toggleFavorite(id)}
      style={styles.star}>
      <Icon name={favorite ? 'starFill' : 'star'} size={24} color={favorite ? Colors.warning : Colors.text} />
    </Pressable>
  );

  if (!object) {
    return (
      <View style={styles.screen}>
        <ScreenHeader left={<BackButton onPress={goBack} />} title="Objet" right={star} />
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Cet objet n’est plus au-dessus de toi</Text>
          <Text style={styles.missingText}>
            {id.startsWith('aircraft-')
              ? 'L’avion a quitté la zone suivie ou n’émet plus sa position.'
              : 'Ses données d’orbite ne sont pas disponibles pour le moment.'}
          </Text>
        </View>
      </View>
    );
  }

  const year = launchYear(object.intlDesignator);
  const inSky = object.elevationDeg > 0;
  const type = KindLabels[object.kind];

  const essentials = [
    `Type      ${type}`,
    `Altitude  ${formatAltitude(object.altitudeKm)}`,
    `Vitesse   ${formatSpeed(object.speedKmh)}`,
    `Pays      ${object.country ?? '—'}`,
  ];
  const sky1 = [
    inSky ? `Dans ton ciel : ${Math.round(object.elevationDeg)}° vers ${cardinalShort(object.azimuthDeg)}` : 'Sous l’horizon',
    `Au sol : ${formatDistance(object.groundDistanceKm)} de toi`,
    `Mis à jour ${formatAgo(object.updatedAt, now)}`,
  ];
  const identifiers =
    object.kind === 'aircraft'
      ? [
          `Indicatif ${object.callsign ?? '—'}`,
          `ICAO      ${id.replace('aircraft-', '').toUpperCase()}`,
          `Cap       ${object.headingDeg !== undefined ? `${Math.round(object.headingDeg)}° ${cardinalShort(object.headingDeg)}` : '—'}`,
          `Compagnie ${object.route?.airline ?? '—'}`,
        ]
      : [
          `NORAD     ${object.noradId ?? '—'}`,
          `COSPAR    ${object.intlDesignator ?? '—'}`,
          `Lancement ${year ?? '—'}`,
          `Groupe    ${object.group ?? '—'}`,
        ];
  const identifiers2 =
    object.kind === 'aircraft'
      ? [object.route ? `Encore ${formatDistance(distanceKm(object, object.route.destination))}` : 'Trajet inconnu']
      : [orbit ? `Un tour de Terre en ${formatNumber(orbitalPeriodMinutes(orbit.omm))} min` : '—'];

  return (
    <View style={styles.screen}>
      <ScreenHeader left={<BackButton onPress={goBack} />} title={object.name} right={star} />
      <ScrollView contentContainerStyle={styles.content}>
        <Paragraph left={essentials} right={sky1} />

        <View style={styles.box}>
          <GlobeView
            style={styles.globe}
            user={user}
            objects={globeObjects}
            tracks={tracks}
            focusId={object.id}
            cameraHeightKm={cameraHeightFor(object)}
          />
        </View>

        <View style={[styles.box, styles.panel]}>
          {object.kind === 'aircraft' ? (
            <RoutePanel object={object} />
          ) : isGeo ? (
            <Text style={styles.panelText}>
              {inSky
                ? `Satellite géostationnaire : il reste toujours au même endroit dans ton ciel, à ${Math.round(object.elevationDeg)}° vers ${cardinalName(object.azimuthDeg)}.`
                : 'Satellite géostationnaire : il ne se lève jamais depuis ta position.'}
            </Text>
          ) : (
            <PassCard
              name={isIss ? 'l’ISS' : object.name}
              pass={nextPass}
              loading={!location}
              clouds={clouds}
              now={now}
              reminder={reminders[id]}
              onRemind={(pass) => sky.remind(id, isIss ? 'L’ISS' : object.name, pass)}
              onCancelReminder={() => sky.cancelRemind(id)}
            />
          )}
        </View>

        <Paragraph left={identifiers} right={identifiers2} />
      </ScrollView>
    </View>
  );
}

function Paragraph({ left, right }: { left: string[]; right: string[] }) {
  return (
    <View style={styles.paragraph}>
      <View style={styles.colLeft}>
        {left.map((line) => (
          <Text key={line} style={styles.data} numberOfLines={1}>
            {line}
          </Text>
        ))}
      </View>
      <View style={styles.colRight}>
        {right.map((line) => (
          <Text key={line} style={styles.data}>
            {line}
          </Text>
        ))}
      </View>
    </View>
  );
}

function RoutePanel({ object }: { object: SkyObject }) {
  const route = object.route;
  if (!route) {
    return (
      <>
        <Text style={styles.panelOverline}>Trajet</Text>
        <Text style={styles.panelText}>
          Trajet inconnu pour ce vol (indicatif absent de la base adsbdb ou incohérent avec le cap de l’avion).
        </Text>
      </>
    );
  }
  const rows = [
    { label: 'Compagnie', value: route.airline ?? '—' },
    { label: 'Départ', value: `${route.origin.city} ${route.origin.code}` },
    { label: 'Destination', value: `${route.destination.city} ${route.destination.code}` },
    { label: 'Reste', value: formatDistance(distanceKm(object, route.destination)) },
  ];
  return (
    <>
      <Text style={styles.panelOverline}>Trajet</Text>
      <Text style={styles.panelTitle}>
        {route.origin.code} → {route.destination.code}
      </Text>
      <DataRows rows={rows} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  star: {
    paddingTop: 4,
  },
  content: {
    gap: 32,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.seven,
  },
  paragraph: {
    flexDirection: 'row',
    gap: 17,
  },
  colLeft: {
    width: 200,
    gap: 14,
  },
  colRight: {
    flex: 1,
    gap: 7,
  },
  data: {
    ...Type.dataSmall,
    color: Colors.textSecondary,
  },
  box: {
    minHeight: 201,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: Colors.paperSoft,
  },
  globe: {
    height: 201,
  },
  panel: {
    gap: Spacing.two,
    padding: Spacing.four,
    justifyContent: 'center',
  },
  panelOverline: {
    ...Type.overline,
    color: Colors.inkLabel,
  },
  panelTitle: {
    ...Type.countdown,
    color: Colors.ink,
  },
  panelText: {
    ...Type.caption,
    color: Colors.ink,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.seven,
  },
  missingTitle: {
    ...Type.cardTitle,
    color: Colors.text,
    textAlign: 'center',
  },
  missingText: {
    ...Type.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
