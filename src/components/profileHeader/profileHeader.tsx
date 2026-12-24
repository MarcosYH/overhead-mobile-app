import { Image } from 'expo-image';
import { View } from 'react-native';

import { styles } from '@/components/profileHeader/profileHeader.style';
import { Typography } from '@/designSystem/components/Typography/Typography';
import type { CurrentPlace } from '@/hooks/useCurrentPlace';
import { formatCoordinates, formatNumber } from '@/utils/satelliteFormat';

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

  return [
    place.name ?? 'Lieu inconnu',
    formatCoordinates(place.latitude, place.longitude),
    place.altitude === null ? 'Altitude inconnue' : `Altitude ${formatNumber(place.altitude)} m`,
  ];
}
