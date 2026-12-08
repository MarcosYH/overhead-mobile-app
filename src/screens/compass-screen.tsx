import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompassDial } from '@/components/compass-dial';
import { ScreenHeader } from '@/components/screen-header';
import { StatusBanner } from '@/components/status-banner';
import { BottomTabInset, Colors, KindColors, Radius, Spacing } from '@/constants/theme';
import { useLiveFeeds, useSky } from '@/context/sky-context';
import { useNow } from '@/hooks/use-now';
import { useOrientation } from '@/hooks/use-orientation';
import { ISS_NORAD_ID } from '@/services/iss';
import { formatDuration, formatPassDate } from '@/utils/format';
import { angleDiff, cardinalName, cardinalShort } from '@/utils/geo';
import { computePasses } from '@/utils/orbit';

const ISS_ID = `sat-${ISS_NORAD_ID}`;
/** "On target" tolerance, in degrees */
const AIM_TOLERANCE = 12;

export default function CompassScreen() {
  const focused = useIsFocused();
  useLiveFeeds(['iss'], focused);

  // Opened from a detail sheet with `?id=`, otherwise the ISS.
  const params = useLocalSearchParams<{ id?: string }>();
  const targetId = params.id ?? ISS_ID;
  const { findObject, orbitFor, location, issPasses } = useSky();
  const { headingDeg, pitchDeg, fieldStrength, available } = useOrientation(focused);
  const insets = useSafeAreaInsets();
  const now = useNow(1000, focused);

  const target = findObject(targetId);
  const orbit = orbitFor(targetId);
  const isIss = targetId === ISS_ID;
  const color = target ? KindColors[target.kind] : KindColors.iss;
  const name = isIss ? 'L’ISS' : (target?.name ?? 'L’objet');

  const passes = useMemo(() => {
    if (isIss) return issPasses;
    if (!orbit || !location) return [];
    return computePasses(orbit.satrec, location, { hours: 72, maxPasses: 2 });
  }, [isIss, issPasses, orbit, location]);
  const nextPass = passes.find((p) => p.start.getTime() > now);

  const aboveHorizon = !!target && target.elevationDeg > 0;
  // Direction of the target relative to where the top of the phone points.
  const relative = target && headingDeg !== null ? angleDiff(headingDeg, target.azimuthDeg) : null;
  const pitchGap = target && pitchDeg !== null ? target.elevationDeg - pitchDeg : null;
  const onTarget =
    aboveHorizon && relative !== null && pitchGap !== null && Math.abs(relative) < AIM_TOLERANCE && Math.abs(pitchGap) < AIM_TOLERANCE;
  const interference = fieldStrength !== null && (fieldStrength < 20 || fieldStrength > 75);

  let guidance: string;
  if (!target) guidance = 'Calcul de la position…';
  else if (!aboveHorizon) {
    guidance = nextPass
      ? `${name} est sous l’horizon. Prochain passage dans ${formatDuration(nextPass.start.getTime() - now)} (${formatPassDate(nextPass.start)}), apparition vers ${cardinalName(nextPass.startAzimuthDeg)}.`
      : `${name} est sous l’horizon en ce moment.`;
  } else if (onTarget) {
    guidance = `Tu vises ${name} ! Regarde dans la direction du haut de ton téléphone.`;
  } else if (relative !== null && Math.abs(relative) >= AIM_TOLERANCE) {
    guidance = `Tourne-toi vers la ${relative > 0 ? 'droite' : 'gauche'} de ${Math.round(Math.abs(relative))}°.`;
  } else if (pitchGap !== null) {
    guidance =
      pitchGap > 0
        ? `Lève le haut de ton téléphone de ${Math.round(pitchGap)}° de plus.`
        : `Baisse le haut de ton téléphone de ${Math.round(-pitchGap)}°.`;
  } else {
    guidance = `Lève ton téléphone vers ${cardinalName(target.azimuthDeg)}.`;
  }


  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Mode boussole"
        subtitle={`Cible : ${isIss ? 'ISS' : (target?.name ?? targetId)}`}
        right={
          !isIss && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.setParams({ id: undefined })}
              style={({ pressed }) => [styles.issButton, pressed && { opacity: 0.7 }]}>
              <Text style={styles.issButtonText}>Viser l’ISS</Text>
            </Pressable>
          )
        }
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + BottomTabInset + Spacing.four }]}>
        {!available && (
          <StatusBanner tone="warning" icon="compass" message="Pas de boussole sur cet appareil : suis les indications de direction." />
        )}
        {interference && (
          <StatusBanner
            tone="warning"
            icon="compass"
            message="Interférences magnétiques : éloigne-toi des objets en métal et fais un « 8 » avec le téléphone."
          />
        )}

        <CompassDial
          headingDeg={headingDeg}
          onTarget={onTarget}
          target={
            target
              ? {
                  azimuthDeg: target.azimuthDeg,
                  color,
                  aboveHorizon,
                  label: `${isIss ? 'ISS' : target.name} · ${Math.round(target.azimuthDeg)}° ${cardinalShort(target.azimuthDeg)}`,
                }
              : undefined
          }
        />

        {target && (
          <View style={styles.readings}>
            <Reading label="Hauteur" value={`${Math.round(target.elevationDeg)}°`} />
            <Reading label="Direction" value={`${Math.round(target.azimuthDeg)}°`} />
            <Reading label="Ton cap" value={headingDeg !== null ? `${Math.round(headingDeg)}°` : '—'} />
            <Reading label="Inclinaison" value={pitchDeg !== null ? `${Math.round(pitchDeg)}°` : '—'} />
          </View>
        )}

        <View style={[styles.card, onTarget && { borderColor: Colors.success }]}>
          <Text style={[styles.cardTitle, { color: onTarget ? Colors.success : Colors.text }]}>
            {aboveHorizon
              ? `${name} à ${Math.round(target!.elevationDeg)}° au-dessus de l’horizon, vers ${cardinalName(target!.azimuthDeg)}`
              : 'Où regarder ?'}
          </Text>
          <Text style={styles.cardText}>{guidance}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Reading({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.reading}>
      <Text style={styles.readingValue}>{value}</Text>
      <Text style={styles.readingLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.four,
    paddingTop: Spacing.two,
  },
  issButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
  },
  issButtonText: {
    color: Colors.onAccent,
    fontWeight: '600',
    fontSize: 13,
  },
  readings: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: Spacing.four,
  },
  reading: {
    alignItems: 'center',
  },
  readingValue: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  readingLabel: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  card: {
    marginHorizontal: Spacing.four,
    gap: Spacing.one,
    padding: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardText: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
});
