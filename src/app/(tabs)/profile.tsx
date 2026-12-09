import { Image } from 'expo-image';
import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import type { ReactNode } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { PLANE_ALERT_RADIUS_KM, useSky } from '@/context';
import { CITIES, CREDITS } from '@/data';
import {
  Colors,
  FilterChips,
  FontFamily,
  KindColors,
  Radius,
  ScreenHeader,
  Spacing,
  Type,
} from '@/design-system';
import { AIRCRAFT_RADIUS_KM, ORBIT_GROUPS } from '@/services';
import { formatAgo, formatCoordinates, formatNumber } from '@/utils';

export default function ProfileScreen() {
  const sky = useSky();
  const { location, locationStatus, favorites, reminders, planeAlerts, orbitsStatus, aircraftStatus, issStatus } = sky;

  const reminderCount = Object.keys(reminders).length;
  const favoriteObjects = favorites.map((id) => ({ id, object: sky.findObject(id) }));
  const initial = (location?.label ?? 'O').charAt(0).toUpperCase();

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Profil" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Image source={require('@/assets/icons/avatar.svg')} style={StyleSheet.absoluteFill} />
            <Text style={styles.initial}>{initial}</Text>
          </View>
          <View style={styles.heroData}>
            <Text style={styles.body} numberOfLines={1}>
              {location ? location.label : 'Position inconnue'}
            </Text>
            <Text style={styles.body}>
              {favorites.length} favori{favorites.length > 1 ? 's' : ''}
            </Text>
            <Text style={styles.body}>
              {reminderCount} rappel{reminderCount > 1 ? 's' : ''} ISS
            </Text>
          </View>
        </View>

        <Section
          title="Ma position"
          subtitle={
            location
              ? `${formatCoordinates(location)} · ${location.source === 'gps' ? 'GPS' : 'choisie à la main'}`
              : locationStatus === 'denied'
                ? 'Position refusée : choisis une ville.'
                : 'Recherche de ta position…'
          }>
          <Pressable
            accessibilityRole="button"
            onPress={() => void sky.requestGpsLocation()}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonLabel}>Utiliser ma position GPS</Text>
          </Pressable>
          <FilterChips
            options={CITIES.map((city) => ({ value: city.label, label: city.label }))}
            selected={location?.source === 'manual' ? [location.label] : []}
            onPress={(label) => {
              const city = CITIES.find((c) => c.label === label);
              if (city) sky.setManualLocation(city);
            }}
          />
        </Section>

        <Section
          title="Favoris"
          subtitle={favorites.length ? 'Objets suivis, enregistrés sur ce téléphone.' : 'Touche l’étoile d’une fiche pour suivre un objet.'}>
          {favoriteObjects.map(({ id, object }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              disabled={!object}
              onPress={() => router.push({ pathname: '/object/[id]', params: { id } })}
              style={({ pressed }) => [styles.favorite, pressed && styles.pressed]}>
              <View style={[styles.dot, { backgroundColor: object ? KindColors[object.kind] : Colors.textMuted }]} />
              <Text style={styles.favoriteName} numberOfLines={1}>
                {object?.name ?? id.replace(/^(sat|aircraft)-/, '')}
              </Text>
              <Text style={styles.data}>{object ? '›' : 'hors zone'}</Text>
            </Pressable>
          ))}
        </Section>

        <Section
          title="Alertes"
          subtitle={`Notification quand un avion va passer à moins de ${PLANE_ALERT_RADIUS_KM} km au-dessus de toi (app ouverte).`}>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Alerte avion</Text>
            <Switch
              value={planeAlerts}
              onValueChange={async (enabled) => {
                const error = await sky.setPlaneAlerts(enabled);
                if (error) Alert.alert('Alerte avion impossible', error);
              }}
              trackColor={{ true: KindColors.aircraft, false: Colors.backgroundSecond }}
            />
          </View>
          <Text style={styles.hint}>
            Rappels de passage de l’ISS : bouton « Me prévenir » de sa fiche ({reminderCount} programmé
            {reminderCount > 1 ? 's' : ''}).
          </Text>
        </Section>

        <Section title="Données" subtitle="Orbites téléchargées une fois par jour puis calculées sur le téléphone.">
          <DataRow
            label="Orbites"
            value={
              orbitsStatus.state === 'loading'
                ? 'chargement…'
                : orbitsStatus.updatedAt
                  ? `${formatNumber(orbitsStatus.count)} · ${formatAgo(orbitsStatus.updatedAt)}`
                  : 'indisponibles'
            }
          />
          <DataRow
            label={`Avions ${AIRCRAFT_RADIUS_KM} km`}
            value={aircraftStatus.updatedAt ? formatAgo(aircraftStatus.updatedAt) : (aircraftStatus.error ?? '—')}
          />
          <DataRow label="ISS" value={issStatus.updatedAt ? formatAgo(issStatus.updatedAt) : (issStatus.error ?? '—')} />
          <Text style={styles.hint}>Groupes : {ORBIT_GROUPS.map((g) => g.label).join(', ')}.</Text>
        </Section>

        <Section
          title="À propos"
          subtitle="« Qu’est-ce qui passe au-dessus de ma tête, là, maintenant ? »">
          <Text style={styles.hint}>
            Projet de groupe du cours de développement mobile React Native (ISEN Méditerranée) : Samy Sadaoui, Raphaël
            Vasseur, Boris Yehouessi.
          </Text>
        </Section>

        <Section title="Crédits" subtitle="Sources de données et bibliothèques utilisées.">
          {CREDITS.map((credit) => (
            <Pressable
              key={credit.name}
              accessibilityRole="link"
              onPress={() => void openBrowserAsync(credit.url)}
              style={({ pressed }) => [styles.credit, pressed && styles.pressed]}>
              <Text style={styles.creditName}>{credit.name}</Text>
              <Text style={styles.hint}>{credit.what}</Text>
            </Pressable>
          ))}
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.body}>{subtitle}</Text>
      {children}
    </View>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.data}>{label}</Text>
      <Text style={[styles.data, styles.dataValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: Spacing.seven,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 40,
    paddingHorizontal: Spacing.seven,
    paddingVertical: 10,
  },
  avatar: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontFamily: FontFamily.extraBold,
    fontSize: 44,
    color: Colors.accent,
  },
  heroData: {
    flex: 1,
    gap: 10,
  },
  section: {
    gap: 10,
    padding: Spacing.seven,
  },
  sectionTitle: {
    ...Type.sectionTitle,
    color: Colors.text,
  },
  body: {
    ...Type.body,
    color: Colors.textSecondary,
  },
  hint: {
    ...Type.caption,
    color: Colors.textMuted,
  },
  button: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.four,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.accent,
  },
  buttonLabel: {
    ...Type.label,
    color: Colors.background,
  },
  pressed: {
    opacity: 0.7,
  },
  favorite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  favoriteName: {
    ...Type.label,
    flex: 1,
    color: Colors.text,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    ...Type.label,
    color: Colors.text,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  data: {
    ...Type.dataSmall,
    color: Colors.textSecondary,
  },
  dataValue: {
    color: Colors.accent,
    flexShrink: 1,
    textAlign: 'right',
  },
  credit: {
    gap: 2,
  },
  creditName: {
    ...Type.label,
    color: Colors.text,
  },
});
