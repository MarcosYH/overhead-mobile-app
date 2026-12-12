import type { SatellitePrediction } from '@/utils/satellite-predictions';

export function formatSummary(prediction: SatellitePrediction, now: number) {
  return prediction.error
    ? 'calcul indisponible'
    : `${formatAltitude(prediction.altitudeKm)} · ${formatNextPass(prediction, now)}`;
}

function formatNextPass(prediction: SatellitePrediction, now: number) {
  if (prediction.nextPassAt === null) return 'aucun passage dans 24 h';

  const totalMinutes = Math.max(0, Math.ceil((prediction.nextPassAt - now) / 60_000));
  if (!totalMinutes) return 'passage imminent';

  const hours = Math.floor(totalMinutes / 60);
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `passe dans ${hours} h ${minutes}`;
}

function formatAltitude(altitudeKm: number | null) {
  return altitudeKm === null ? '— km' : `${Math.round(altitudeKm)} km`;
}
