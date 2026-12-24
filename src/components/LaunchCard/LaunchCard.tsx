import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { LaunchBadges } from '@/components/LaunchBadges/LaunchBadges';
import { styles } from '@/components/LaunchCard/LaunchCard.style';
import { Typography } from '@/designSystem/components/Typography/Typography';
import { ValueTile } from '@/designSystem/components/ValueTile/ValueTile';
import type { Launch } from '@/utils/launchParser';
import { countdownParts, formatLaunchDate, isPreciseTime } from '@/utils/launchFormat';

type LaunchCardProps = {
  launch: Launch;
  now: number;
  overline: string;
};

export function LaunchCard({ launch, now, overline }: LaunchCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${launch.rocket}, ${launch.mission}`}
      onPress={() => router.push({ pathname: '/lancements/[id]', params: { id: launch.id } })}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {launch.image && <Image source={launch.image} contentFit="cover" transition={300} style={StyleSheet.absoluteFill} />}
      <View style={styles.shade}>
        <LaunchBadges launch={launch} />
        <Typography variant="overline" weight="bold" color="accentOrange">
          {launch.net <= now ? 'Lancement en cours' : overline}
        </Typography>
        <Typography variant="cardTitle" color="titleWhite" numberOfLines={1}>
          {`${launch.rocket} · ${launch.mission}`}
        </Typography>
        <Typography variant="caption" weight="medium" color="textLight" numberOfLines={1}>
          {`${launch.provider} · ${launch.location}`}
        </Typography>
        {isPreciseTime(launch) ? (
          <View style={styles.countdown}>
            {countdownParts(launch.net, now).map(({ value, label }) => (
              <ValueTile key={label} value={value} label={label} />
            ))}
          </View>
        ) : (
          <Typography variant="data" color="textLighter" style={styles.date}>
            {formatLaunchDate(launch)}
          </Typography>
        )}
      </View>
    </Pressable>
  );
}
