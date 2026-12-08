import { openBrowserAsync } from 'expo-web-browser';
import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { CITIES } from '@/constants/cities';
import { Colors, KindColors, Radius, Spacing } from '@/constants/theme';
import { PLANE_ALERT_RADIUS_KM, useSky, type ToggleableKind } from '@/context/sky-context';
import { ORBIT_GROUPS } from '@/services/celestrak';
import { AIRCRAFT_RADIUS_KM } from '@/services/opensky';
import { formatAgo, formatNumber } from '@/utils/format';
import { formatCoordinates } from '@/utils/geo';

const LAYERS: { kind: ToggleableKind; label: string }[] = [
  { kind: 'aircraft', label: 'Avions' },
  { kind: 'satellite', label: 'Satellites' },
  { kind: 'debris', label: 'Débris spatiaux' },
];

const CREDITS = [
  { name: 'OpenSky Network', what: 'positions des avions', url: 'https://opensky-network.org' },
  { name: 'CelesTrak', what: 'orbites des satellites et débris (OMM)', url: 'https://celestrak.org' },
  { name: 'wheretheiss.at', what: 'position de l’ISS en temps réel', url: 'https://wheretheiss.at' },
  { name: 'Open-Meteo', what: 'couverture nuageuse (CC BY 4.0)', url: 'https://open-meteo.com' },
  { name: 'CesiumJS', what: 'globe 3D (Apache 2.0)', url: 'https://cesium.com/platform/cesiumjs/' },
  { name: 'Esri (ArcGIS Online)', what: 'fonds de carte : Plan gris foncé et Satellite (Esri, HERE, Garmin, Maxar, © OpenStreetMap)', url: 'https://www.esri.com/en-us/legal/terms/full-master-agreement' },
  { name: 'satellite.js', what: 'calcul des orbites SGP4 (MIT)', url: 'https://github.com/shashwatak/satellite-js' },
];

export default function InfoScreen() {
  const sky = useSky();
  const { location, locationStatus, visibleKinds, toggleKind, orbitsStatus, aircraftStatus, issStatus, planeAlerts } = sky;
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.six }]}
      contentInsetAdjustmentBehavior="automatic">
      <Section title="Ma position">
        <Text style={styles.text}>
          {location
            ? `${location.label} · ${formatCoordinates(location)} (${location.source === 'gps' ? 'GPS' : 'choisie à la main'})`
            : locationStatus === 'denied'
              ? 'Accès à la position refusé. Choisis une ville ci-dessous.'
              : 'Recherche de ta position…'}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void sky.requestGpsLocation()}
          style={({ pressed }) => [styles.gpsButton, pressed && styles.pressed]}>
          <Icon name="location" size={16} color={Colors.accent} />
          <Text style={styles.gpsText}>Utiliser ma position GPS</Text>
        </Pressable>
        <Text style={styles.label}>Ou choisis une ville</Text>
        <View style={styles.cities}>
          {CITIES.map((city) => {
            const active = location?.source === 'manual' && location.label === city.label;
            return (
              <Pressable
                key={city.label}
                onPress={() => sky.setManualLocation(city)}
                style={({ pressed }) => [styles.city, active && styles.cityActive, pressed && styles.pressed]}>
                <Text style={[styles.cityText, active && styles.cityTextActive]}>{city.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Filtres du globe">
        {LAYERS.map(({ kind, label }) => (
          <View key={kind} style={styles.switchRow}>
            <View style={[styles.dot, { backgroundColor: KindColors[kind] }]} />
            <Text style={styles.switchLabel}>{label}</Text>
            <Switch
              value={visibleKinds[kind]}
              onValueChange={() => toggleKind(kind)}
              trackColor={{ true: KindColors[kind], false: Colors.surfaceRaised }}
            />
          </View>
        ))}
        <Text style={styles.hint}>L’ISS reste toujours affichée.</Text>
      </Section>

      <Section title="Alertes">
        <View style={styles.switchRow}>
          <View style={[styles.dot, { backgroundColor: KindColors.aircraft }]} />
          <Text style={styles.switchLabel}>Alerte avion</Text>
          <Switch
            value={planeAlerts}
            onValueChange={async (enabled) => {
              const error = await sky.setPlaneAlerts(enabled);
              if (error) Alert.alert('Alerte avion impossible', error);
            }}
            trackColor={{ true: KindColors.aircraft, false: Colors.surfaceRaised }}
          />
        </View>
        <Text style={styles.hint}>
          Une notification quand un avion va passer à moins de {PLANE_ALERT_RADIUS_KM} km au-dessus de toi, avec la
          direction où regarder. Fonctionne quand l’app est ouverte (les positions des avions ne peuvent pas être
          suivies en arrière-plan).
        </Text>
        <Text style={styles.hint}>Rappel ISS : bouton cloche sous le globe, 10 min avant chaque passage.</Text>
      </Section>

      <Section title="Données">
        <DataRow
          label="Orbites (CelesTrak)"
          value={
            orbitsStatus.state === 'loading'
              ? 'chargement…'
              : orbitsStatus.updatedAt
                ? `${formatNumber(orbitsStatus.count)} objets · ${formatAgo(orbitsStatus.updatedAt)}`
                : 'indisponibles'
          }
        />
        <DataRow
          label={`Avions (${AIRCRAFT_RADIUS_KM} km)`}
          value={aircraftStatus.updatedAt ? formatAgo(aircraftStatus.updatedAt) : (aircraftStatus.error ?? '—')}
        />
        <DataRow label="ISS" value={issStatus.updatedAt ? formatAgo(issStatus.updatedAt) : (issStatus.error ?? '—')} />
        <Text style={styles.hint}>
          Orbites téléchargées une fois par jour ({ORBIT_GROUPS.map((g) => g.label).join(', ')}) puis calculées sur le
          téléphone. Avions rafraîchis toutes les 30 s quand un écran les affiche.
        </Text>
      </Section>

      <Section title="À propos">
        <Text style={styles.text}>
          Overhead répond à une question : « Qu’est-ce qui passe au-dessus de ma tête, là, maintenant ? » Avions, ISS,
          satellites et débris, à partir de ta position.
        </Text>
        <Text style={styles.hint}>
          Projet de groupe du cours de développement mobile React Native (ISEN Méditerranée) : Samy Sadaoui, Raphaël
          Vasseur, Boris Yehouessi.
        </Text>
      </Section>

      <Section title="Crédits des sources de données">
        {CREDITS.map((credit) => (
          <Pressable
            key={credit.name}
            accessibilityRole="link"
            onPress={() => void openBrowserAsync(credit.url)}
            style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
            <View style={styles.creditTexts}>
              <Text style={styles.creditName}>{credit.name}</Text>
              <Text style={styles.hint}>{credit.what}</Text>
            </View>
            <Icon name="link" size={14} color={Colors.textMuted} />
          </Pressable>
        ))}
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.text}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.five,
    padding: Spacing.four,
  },
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionBody: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  text: {
    color: Colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
  hint: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  gpsText: {
    color: Colors.accent,
    fontWeight: '600',
  },
  cities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  city: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceRaised,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cityActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  cityTextActive: {
    color: Colors.onAccent,
    fontWeight: '600',
  },
  cityText: {
    color: Colors.text,
    fontSize: 13,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  switchLabel: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  dataValue: {
    color: Colors.textSecondary,
    fontSize: 14,
    flexShrink: 1,
    textAlign: 'right',
  },
  credit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  creditTexts: {
    flex: 1,
  },
  creditName: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
