import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';

import { styles } from '@/components/satelliteDetail/satelliteDetail.style';
import type { SatellitePass } from '@/context/satellitePasses';
import { DataColumns } from '@/designSystem/components/dataColumns';
import { InfoCard, type InfoRow } from '@/designSystem/components/infoCard';
import type { Satellite } from '@/services/celestrak.service';
import {
  describePass,
  describePosition,
  PASS_ELEVATION_DEGREES,
  predictSatellite,
  type ObserverLocation,
  type SatellitePassWindow,
} from '@/utils/satellite-predictions';
import {
  formatAltitude,
  formatClock,
  formatCompass,
  formatDate,
  formatDegrees,
  formatMinutes,
  formatNumber,
} from '@/utils/satelliteFormat';
import { kindInfo } from '@/utils/satelliteKinds';

type SatelliteDetailProps = {
  pass: SatellitePass;
  observer: ObserverLocation;
};

const EARTH_RADIUS_KM = 6378.137;
const EARTH_MU = 398600.4418;

export function SatelliteDetail({ pass, observer }: SatelliteDetailProps) {
  const now = useClock();
  const minute = Math.floor(now / 60_000) * 60_000;
  const { satellite } = pass;
  const upcoming = upcomingPass(satellite, observer, minute);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DataColumns left={identityLines(pass)} right={orbitLines(satellite)} />
      <InfoCard title="Position actuelle" rows={positionRows(satellite, observer, now)} />
      <InfoCard title="Prochain passage" rows={passRows(upcoming, now)} />
      <DataColumns left={elementLines(satellite)} right={altitudeLines(satellite)} />
    </ScrollView>
  );
}

function useClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function identityLines({ satellite, kind }: SatellitePass) {
  return [
    kindInfo(kind).single,
    `NORAD ${satellite.NORAD_CAT_ID}`,
    `COSPAR ${satellite.OBJECT_ID}`,
    `Lancé en ${satellite.OBJECT_ID.slice(0, 4)}`,
  ];
}

function orbitLines(satellite: Satellite) {
  return [
    `Inclinaison ${formatDegrees(Number(satellite.INCLINATION))}`,
    `Période ${formatMinutes(Math.round(1440 / Number(satellite.MEAN_MOTION)))}`,
    `Excentricité ${Number(satellite.ECCENTRICITY).toFixed(4)}`,
  ];
}

function elementLines(satellite: Satellite) {
  return [
    `Éléments du ${formatDate(Date.parse(`${satellite.EPOCH}Z`))}`,
    `${formatNumber(Number(satellite.MEAN_MOTION), 2)} orbites par jour`,
    `Révolution n° ${satellite.REV_AT_EPOCH ?? '—'}`,
    'Source CelesTrak',
  ];
}

function altitudeLines(satellite: Satellite) {
  const meanMotion = (Number(satellite.MEAN_MOTION) * 2 * Math.PI) / 86400;
  const semiMajorAxis = Math.cbrt(EARTH_MU / meanMotion ** 2);
  const eccentricity = Number(satellite.ECCENTRICITY);
  return [
    `Apogée ${formatAltitude(semiMajorAxis * (1 + eccentricity) - EARTH_RADIUS_KM)}`,
    `Périgée ${formatAltitude(semiMajorAxis * (1 - eccentricity) - EARTH_RADIUS_KM)}`,
  ];
}

function positionRows(satellite: Satellite, observer: ObserverLocation, now: number): InfoRow[] {
  try {
    const position = describePosition(satellite, observer, now);
    return [
      { label: 'Altitude', value: formatAltitude(position.altitudeKm) },
      { label: 'Vitesse', value: `${formatNumber(position.speedKmS * 3600)} km/h` },
      { label: 'Latitude', value: formatDegrees(position.latitude, 2) },
      { label: 'Longitude', value: formatDegrees(position.longitude, 2) },
      { label: 'Élévation', value: formatDegrees(position.elevation) },
      { label: 'Direction', value: `${formatCompass(position.azimuth)} · ${formatDegrees(position.azimuth, 0)}` },
    ];
  } catch {
    return [{ label: 'Position', value: 'indisponible' }];
  }
}

function upcomingPass(satellite: Satellite, observer: ObserverLocation, minute: number) {
  try {
    const { elevation, nextPassAt } = predictSatellite(satellite, observer, minute);
    const start = (elevation ?? -90) >= PASS_ELEVATION_DEGREES ? minute : nextPassAt;
    return start === null ? null : describePass(satellite, observer, start);
  } catch {
    return null;
  }
}

function passRows(window: SatellitePassWindow | null, now: number): InfoRow[] {
  if (!window) return [{ label: `Au-dessus de ${PASS_ELEVATION_DEGREES}°`, value: 'aucun dans 24 h' }];

  const minutesLeft = Math.ceil((window.start - now) / 60_000);
  return [
    { label: 'Dans', value: minutesLeft > 0 ? formatMinutes(minutesLeft) : 'maintenant' },
    { label: 'Début', value: formatClock(window.start) },
    { label: 'Fin', value: formatClock(window.end) },
    { label: 'Durée', value: formatMinutes(Math.max(1, Math.round((window.end - window.start) / 60_000))) },
    { label: 'Élévation max', value: formatDegrees(window.maxElevation, 0) },
  ];
}
