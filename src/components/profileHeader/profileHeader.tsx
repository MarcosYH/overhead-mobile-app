import { Image } from 'expo-image';
import { View } from 'react-native';

import { styles } from '@/components/profileHeader/profileHeader.style';
import { Typography } from '@/designSystem/components/typography';
import type { CurrentPlace } from '@/hooks/useCurrentPlace';
import { formatDegrees, formatNumber } from '@/utils/satelliteFormat';

type ProfileHeaderProps = {
  place: CurrentPlace | null;
  error: string | null;
};

export function ProfileHeader({ place, error }: ProfileHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Image source={require('@/assets/images/profileLogo.svg')} contentFit="contain" style={styles.logo} />
      </View>
      <View style={styles.lines}>
        {placeLines(place, error).map((line) => (
          <Typography key={line} variant="body" weight="medium" color="textLight" numberOfLines={1}>
            {line}
          </Typography>
        ))}
      </View>
    </View>
  );
}

function placeLines(place: CurrentPlace | null, error: string | null) {
  if (error) return [error];
  if (!place) return ['Localisation…'];

  const latitude = `${formatDegrees(Math.abs(place.latitude), 2)} ${place.latitude >= 0 ? 'N' : 'S'}`;
  const longitude = `${formatDegrees(Math.abs(place.longitude), 2)} ${place.longitude >= 0 ? 'E' : 'O'}`;
  return [
    place.name ?? 'Lieu inconnu',
    `${latitude} · ${longitude}`,
    place.altitude === null ? 'Altitude inconnue' : `Altitude ${formatNumber(place.altitude)} m`,
  ];
}
