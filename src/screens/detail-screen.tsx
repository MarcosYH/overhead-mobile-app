import { router, Stack, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlobeView, type GlobeTrack } from '@/components/globe/globe-view';
import { Icon } from '@/components/icon';
import { KindBadge } from '@/components/kind-badge';
import { PassCard } from '@/components/pass-card';
import { StatTile } from '@/components/stat-tile';
import { Colors, KindColors, KindLabels, Radius, Spacing } from '@/constants/theme';
import { useLiveFeeds, useSky } from '@/context/sky-context';
import { useNow } from '@/hooks/use-now';
import { ISS_NORAD_ID } from '@/services/iss';
import type { SkyObject } from '@/types/sky';
import { formatAgo, formatAltitude, formatDistance, formatNumber, formatSpeed } from '@/utils/format';
import { cardinalName, cardinalShort, distanceKm } from '@/utils/geo';
import { computePasses, groundTrack, launchYear, orbitalPeriodMinutes } from '@/utils/orbit';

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
  const insets = useSafeAreaInsets();
  const now = useNow(1000, focused);

  const object = findObject(id);
  const orbit = orbitFor(id);
  const isIss = orbit?.noradId === ISS_NORAD_ID || object?.kind === 'iss';
  const favorite = isFavorite(id);
  const isGeo = (object?.altitudeKm ?? 0) > 30_000;

  // One full orbit around the current position, recomputed every minute.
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

  // ISS passes are already computed by the context; other satellites on demand.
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

  const headerRight = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      hitSlop={12}
      onPress={() => toggleFavorite(id)}>
      <Icon name={favorite ? 'starFill' : 'star'} size={22} color={favorite ? Colors.warning : Colors.text} />
    </Pressable>
  );

  if (!object) {
    return (
      <View style={[styles.screen, styles.missing]}>
        <Stack.Screen options={{ title: 'Objet', headerRight }} />
        <Text style={styles.missingTitle}>Cet objet n’est plus au-dessus de toi</Text>
        <Text style={styles.missingText}>
          {id.startsWith('aircraft-')
            ? 'L’avion a quitté la zone suivie ou n’émet plus sa position.'
            : 'Ses données d’orbite ne sont pas disponibles pour le moment.'}
        </Text>
      </View>
    );
  }

  const color = KindColors[object.kind];
  const year = launchYear(object.intlDesignator);
  const inSky = object.elevationDeg > 0;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.six }]}
      contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{ title: object.name, headerRight }} />

      <GlobeView
        style={styles.globe}
        user={user}
        objects={globeObjects}
        tracks={tracks}
        focusId={object.id}
        cameraHeightKm={cameraHeightFor(object)}
      />

      <View style={styles.identity}>
        <KindBadge kind={object.kind} size={48} />
        <View style={styles.identityText}>
          <Text style={styles.name}>{object.name}</Text>
          <Text style={[styles.kind, { color }]}>
            {object.kind === 'iss' ? 'Station spatiale internationale' : KindLabels[object.kind]}
            {object.group && object.kind !== 'iss' ? ` · ${object.group}` : ''}
            {object.route?.airline ? ` · ${object.route.airline}` : ''}
          </Text>
        </View>
      </View>

      {object.route && (
        <View style={styles.grid}>
          <StatTile
            label="Trajet"
            value={`${object.route.origin.city} (${object.route.origin.code}) → ${object.route.destination.city} (${object.route.destination.code})`}
            hint={`Encore ${formatDistance(distanceKm(object, object.route.destination))} jusqu’à ${object.route.destination.name}`}
          />
        </View>
      )}

      <View style={styles.grid}>
        <StatTile label="Altitude" value={formatAltitude(object.altitudeKm)} />
        <StatTile label="Vitesse" value={formatSpeed(object.speedKmh)} />
        <StatTile
          label={object.kind === 'aircraft' ? 'Pays d’origine' : 'Pays / opérateur'}
          value={object.country ?? 'Non renseigné'}
        />
        {object.kind === 'aircraft' ? (
          <StatTile
            label="Cap"
            value={object.headingDeg !== undefined ? `${Math.round(object.headingDeg)}° ${cardinalShort(object.headingDeg)}` : '—'}
          />
        ) : (
          <StatTile label="En orbite depuis" value={year ? String(year) : '—'} hint={object.intlDesignator} />
        )}
        <StatTile
          label="Dans ton ciel"
          value={inSky ? `${Math.round(object.elevationDeg)}° · ${cardinalShort(object.azimuthDeg)}` : 'Sous l’horizon'}
          hint={inSky ? `hauteur, vers ${cardinalName(object.azimuthDeg)}` : undefined}
        />
        <StatTile label="Distance au sol" value={formatDistance(object.groundDistanceKm)} hint="jusqu’au point sous l’objet" />
        {object.kind === 'aircraft' ? (
          <StatTile label="Indicatif" value={object.callsign ?? '—'} hint={id.replace('aircraft-', 'ICAO ')} />
        ) : (
          <StatTile
            label="Tour de la Terre"
            value={orbit ? `${formatNumber(orbitalPeriodMinutes(orbit.omm))} min` : '—'}
            hint={object.noradId ? `NORAD ${object.noradId}` : undefined}
          />
        )}
      </View>

      <Text style={styles.updated}>Mis à jour {formatAgo(object.updatedAt, now)}</Text>

      {object.kind !== 'aircraft' &&
        (isGeo ? (
          <View style={styles.note}>
            <Text style={styles.noteText}>
              {inSky
                ? `Satellite géostationnaire : il reste toujours au même endroit dans ton ciel, à ${Math.round(object.elevationDeg)}° vers ${cardinalName(object.azimuthDeg)}.`
                : 'Satellite géostationnaire : il ne se lève jamais depuis ta position.'}
            </Text>
          </View>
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
        ))}

      {object.kind !== 'aircraft' && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate({ pathname: '/compass', params: { id } })}
          style={({ pressed }) => [styles.secondaryButton, pressed && { opacity: 0.7 }]}>
          <Icon name="compass" size={16} color={Colors.accent} />
          <Text style={styles.secondaryText}>Le retrouver avec la boussole</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.four,
    padding: Spacing.four,
  },
  globe: {
    height: 240,
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  identityText: {
    flex: 1,
  },
  name: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  kind: {
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  updated: {
    color: Colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: -Spacing.two,
  },
  note: {
    padding: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noteText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    minHeight: 44,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  secondaryText: {
    color: Colors.accent,
    fontWeight: '600',
    fontSize: 15,
  },
  missing: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.six,
  },
  missingTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  missingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
  },
});
