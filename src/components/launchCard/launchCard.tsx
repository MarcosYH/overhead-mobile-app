import { View } from 'react-native';

import { styles } from '@/components/launchCard/launchCard.style';
import { Typography } from '@/designSystem/components/typography';
import { ValueTile } from '@/designSystem/components/valueTile';
import type { Launch } from '@/services/launchLibrary.service';
import { countdownParts } from '@/utils/launchFormat';

type LaunchCardProps = {
  launch: Launch;
  now: number;
};

export function LaunchCard({ launch, now }: LaunchCardProps) {
  return (
    <View style={styles.card}>
      <Typography variant="overline" weight="bold" color="accentOrange">
        {launch.net <= now ? 'Lancement en cours' : 'Prochain lancement'}
      </Typography>
      <Typography variant="cardTitle" color="titleWhite" numberOfLines={1}>
        {`${launch.rocket} · ${launch.mission}`}
      </Typography>
      <Typography variant="caption" weight="medium" color="textLight" numberOfLines={1}>
        {`${launch.provider} · ${launch.location}`}
      </Typography>
      <View style={styles.countdown}>
        {countdownParts(launch.net, now).map(({ value, label }) => (
          <ValueTile key={label} value={value} label={label} />
        ))}
      </View>
    </View>
  );
}
