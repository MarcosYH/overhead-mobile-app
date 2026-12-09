import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, type DataRow, DataRows, Radius, Spacing, Type } from '@/design-system';
import type { Pass, SkyObject } from '@/types';
import { formatAltitude, formatDuration, formatSpeed, KindLabels, launchYear } from '@/utils';

type Props = {
  object: SkyObject;
  nextPass?: Pass;
  now: number;
  onClose: () => void;
  onOpen: () => void;
};

function rowsFor(object: SkyObject, nextPass: Pass | undefined, now: number): DataRow[] {
  const altitude = { label: 'Altitude', value: formatAltitude(object.altitudeKm) };
  const speed = { label: 'Vitesse', value: formatSpeed(object.speedKmh) };
  if (object.kind === 'aircraft') {
    return [
      { label: 'Compagnie', value: object.route?.airline ?? object.country ?? '—' },
      { label: 'Départ', value: object.route ? `${object.route.origin.city} ${object.route.origin.code}` : '—' },
      {
        label: 'Destination',
        value: object.route ? `${object.route.destination.city} ${object.route.destination.code}` : '—',
      },
      altitude,
      speed,
    ];
  }
  const year = launchYear(object.intlDesignator);
  const rows: DataRow[] = [
    { label: 'Type', value: object.group ?? KindLabels[object.kind] },
    { label: 'Pays', value: object.country ?? '—' },
    altitude,
    speed,
  ];
  if (nextPass) {
    const inProgress = nextPass.start.getTime() <= now;
    rows.push({
      label: 'Prochain passage',
      value: inProgress ? 'en ce moment' : `dans ${formatDuration(nextPass.start.getTime() - now)}`,
    });
  } else if (year) {
    rows.push({ label: 'En orbite depuis', value: String(year) });
  }
  return rows;
}

export function ObjectSheet({ object, nextPass, now, onClose, onOpen }: Props) {
  return (
    <LinearGradient
      colors={['#40E996', Colors.paper]}
      locations={[0.167, 0.383]}
      start={{ x: 0, y: 1 }}
      end={{ x: 0.8, y: 0 }}
      style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {object.name}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={onClose} hitSlop={12}>
          <Image source={require('@/assets/icons/close.svg')} style={styles.close} contentFit="contain" />
        </Pressable>
      </View>
      <DataRows rows={rowsFor(object, nextPass, now)} />
      <Pressable
        accessibilityRole="button"
        onPress={onOpen}
        style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
        <Text style={styles.openLabel}>Voir la fiche complète</Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    paddingTop: Spacing.four,
    paddingBottom: 18,
    paddingHorizontal: 18,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  title: {
    ...Type.cardTitle,
    flex: 1,
    color: Colors.ink,
  },
  close: {
    width: 18,
    height: 18,
  },
  open: {
    alignSelf: 'flex-end',
    marginTop: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.ink,
  },
  openLabel: {
    ...Type.label,
    color: Colors.paper,
  },
  pressed: {
    opacity: 0.8,
  },
});
