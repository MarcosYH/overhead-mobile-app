import { Image } from 'expo-image';
import { openBrowserAsync } from 'expo-web-browser';
import { ScrollView, View } from 'react-native';

import { LaunchBadges } from '@/components/launchBadges/launchBadges';
import { styles } from '@/components/launchDetail/launchDetail.style';
import { Button } from '@/designSystem/components/Button/Button';
import { InfoCard, type InfoRow } from '@/designSystem/components/InfoCard/InfoCard';
import { Typography } from '@/designSystem/components/Typography/Typography';
import { ValueTile } from '@/designSystem/components/ValueTile/ValueTile';
import { useClock } from '@/hooks/useClock';
import type { Launch } from '@/utils/launchParser';
import {
  countdownParts,
  formatLaunchDate,
  formatWindow,
  isPreciseTime,
  missionTypeLabel,
  orbitLabel,
} from '@/utils/launchFormat';
import { formatCoordinates } from '@/utils/satelliteFormat';

export function LaunchDetail({ launch }: { launch: Launch }) {
  const now = useClock(1000);
  const videoUrl = launch.videoUrl;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {launch.image && <Image source={launch.image} contentFit="cover" transition={300} style={styles.hero} />}
      <View style={styles.heading}>
        <LaunchBadges launch={launch} />
        <Typography variant="sectionTitle" color="titleWhite">
          {launch.mission}
        </Typography>
        <Typography variant="body" weight="medium" color="textLight">
          {`${launch.provider} · ${launch.location}`}
        </Typography>
      </View>
      {isPreciseTime(launch) && launch.net > now && (
        <View style={styles.countdown}>
          {countdownParts(launch.net, now).map(({ value, label }) => (
            <ValueTile key={label} value={value} label={label} />
          ))}
        </View>
      )}
      {videoUrl && (
        <Button
          primary
          label={launch.live ? 'Regarder le direct' : 'Voir la vidéo'}
          onPress={() => void openBrowserAsync(videoUrl)}
        />
      )}
      <InfoCard title="Lancement" rows={launchRows(launch)} />
      <InfoCard title="Mission" rows={missionRows(launch)} />
      {launch.missionDescription && (
        <Typography variant="body" color="textLight">
          {launch.missionDescription}
        </Typography>
      )}
      <InfoCard title="Pas de tir" rows={padRows(launch)} />
      {launch.mapImage && <Image source={launch.mapImage} contentFit="cover" transition={300} style={styles.map} />}
      <Typography variant="dataSmall" color="textLight" style={styles.credit}>
        Données : Launch Library 2 (The Space Devs)
      </Typography>
    </ScrollView>
  );
}

function launchRows(launch: Launch): InfoRow[] {
  const window = formatWindow(launch);
  return compact([
    { label: 'Date', value: formatLaunchDate(launch) },
    window && { label: 'Fenêtre de tir', value: window },
    { label: 'Lanceur', value: launch.rocket },
    { label: 'Agence', value: launch.provider },
    launch.orbitalCountYear !== null && {
      label: 'Lancement orbital',
      value: `${launch.orbitalCountYear}e de l’année`,
    },
  ]);
}

function missionRows(launch: Launch): InfoRow[] {
  return compact([
    launch.missionType && { label: 'Type', value: missionTypeLabel(launch.missionType) },
    launch.orbit && { label: 'Orbite', value: orbitLabel(launch.orbit) },
    launch.probability !== null && { label: 'Météo favorable', value: `${launch.probability} %` },
    launch.weather && { label: 'Météo', value: launch.weather },
  ]);
}

function padRows(launch: Launch): InfoRow[] {
  return compact([
    launch.pad && { label: 'Pas de tir', value: launch.pad },
    { label: 'Site', value: launch.location },
    launch.country && { label: 'Pays', value: launch.country },
    launch.latitude !== null &&
      launch.longitude !== null && { label: 'Coordonnées', value: formatCoordinates(launch.latitude, launch.longitude) },
  ]);
}

function compact(rows: (InfoRow | false | null | '')[]) {
  return rows.filter((row): row is InfoRow => Boolean(row));
}
