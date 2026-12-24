import type { SatellitePrediction } from '@/utils/satellite-predictions';
import { PASS_ELEVATION_DEGREES } from '@/utils/satellite-predictions';

export function formatSummary(prediction: SatellitePrediction, now: number) {
  return prediction.error
    ? 'calcul indisponible'
    : `${formatAltitude(prediction.altitudeKm)} · ${formatNextPass(prediction, now)}`;
}

export function formatNextPass(prediction: SatellitePrediction, now: number) {
  if ((prediction.elevation ?? -90) >= PASS_ELEVATION_DEGREES) return 'visible maintenant';
  if (prediction.nextPassAt === null) return 'aucun passage dans 24 h';
  const minutes = Math.max(0, Math.ceil((prediction.nextPassAt - now) / 60_000));
  return minutes ? `passe dans ${formatMinutes(minutes)}` : 'passage imminent';
}

export function formatAltitude(altitudeKm: number | null) {
  return altitudeKm === null ? '— km' : `${formatNumber(altitudeKm)} km`;
}

export function formatNumber(value: number, digits = 0) {
  return value.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatDegrees(value: number, digits = 1) {
  return `${formatNumber(value, digits)}°`;
}

export function formatCoordinates(latitude: number, longitude: number) {
  const north = `${formatDegrees(Math.abs(latitude), 2)} ${latitude >= 0 ? 'N' : 'S'}`;
  const east = `${formatDegrees(Math.abs(longitude), 2)} ${longitude >= 0 ? 'E' : 'O'}`;
  return `${north} · ${east}`;
}

export function formatClock(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours ? `${hours} h ${String(minutes).padStart(2, '0')}` : `${minutes} min`;
}

export function formatCompass(azimuth: number) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return directions[Math.round(azimuth / 45) % directions.length];
}
