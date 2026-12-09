import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Type } from '@/design-system';
import type { Launch } from '@/services';

function title(launch: Launch) {
  return launch.mission ? `${launch.rocket} · ${launch.mission}` : launch.rocket;
}

function subtitle(launch: Launch) {
  return [launch.provider, launch.site].filter(Boolean).join(' · ');
}

export function launchDelay(net: number, now: number): string {
  const minutes = Math.round((net - now) / 60_000);
  if (minutes <= 0) return 'en cours';
  if (minutes < 60) return `dans ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `dans ${hours} h`;
  return `dans ${Math.round(hours / 24)} j`;
}

export function LaunchCard({ launch, now }: { launch: Launch; now: number }) {
  const remaining = Math.max(0, launch.net - now);
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const boxes = [
    { value: days, unit: days > 1 ? 'jours' : 'jour' },
    { value: hours, unit: hours > 1 ? 'heures' : 'heure' },
    { value: minutes, unit: 'min' },
  ];
  return (
    <View style={styles.card}>
      <Text style={styles.overline}>{remaining === 0 ? 'Lancement en cours' : 'Prochain lancement'}</Text>
      <Text style={styles.cardTitle} numberOfLines={1}>
        {title(launch)}
      </Text>
      <Text style={styles.caption} numberOfLines={1}>
        {subtitle(launch)}
      </Text>
      <View style={styles.countdown}>
        {boxes.map((box) => (
          <View key={box.unit} style={styles.box}>
            <Text style={styles.countdownValue}>{String(box.value).padStart(2, '0')}</Text>
            <Text style={styles.caption}>{box.unit}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function LaunchRow({ launch, now }: { launch: Launch; now: number }) {
  return (
    <View style={styles.row}>
      <Image source={require('@/assets/icons/rocket.svg')} style={styles.rocket} contentFit="contain" />
      <View style={styles.texts}>
        <Text style={styles.label} numberOfLines={1}>
          {title(launch)}
        </Text>
        <Text style={styles.caption} numberOfLines={1}>
          {subtitle(launch)}
        </Text>
      </View>
      <Text style={styles.delay}>{launchDelay(launch.net, now)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.one,
    paddingTop: 14,
    paddingBottom: Spacing.four,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.xl,
  },
  overline: {
    ...Type.overline,
    color: Colors.highlight,
  },
  cardTitle: {
    ...Type.cardTitle,
    color: Colors.text,
  },
  caption: {
    ...Type.caption,
    color: Colors.textSecondary,
  },
  countdown: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: Spacing.two,
    paddingHorizontal: 10,
  },
  box: {
    flex: 1,
    height: 60,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  countdownValue: {
    ...Type.countdown,
    color: Colors.text,
  },
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  rocket: {
    width: 32,
    height: 32,
  },
  texts: {
    flex: 1,
    gap: Spacing.half,
  },
  label: {
    ...Type.label,
    color: Colors.text,
  },
  delay: {
    ...Type.label,
    color: Colors.highlight,
  },
});
