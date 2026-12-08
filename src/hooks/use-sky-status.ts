import type { IconName } from '@/components/icon';
import { AIRCRAFT_WEB_UNAVAILABLE, useSky } from '@/context/sky-context';

type Banner = { message: string; tone: 'info' | 'warning' | 'error'; icon: IconName } | null;

/** The one message worth showing at the top of a screen (offline, cache, GPS…). */
export function useSkyStatus(): Banner {
  const { offline, orbitsStatus, aircraftStatus, locationStatus, location } = useSky();

  if (!location && locationStatus === 'denied') {
    return {
      message: 'Position refusée : choisis une ville dans Infos pour voir le ciel au-dessus de toi.',
      tone: 'warning',
      icon: 'location',
    };
  }
  if (!location && locationStatus === 'error') {
    return {
      message: 'Position introuvable : active la localisation ou choisis une ville dans Infos.',
      tone: 'warning',
      icon: 'location',
    };
  }
  if (offline) {
    return {
      message:
        orbitsStatus.count > 0
          ? 'Pas de connexion : satellites calculés depuis les dernières orbites en cache.'
          : 'Pas de connexion : aucune donnée disponible pour le moment.',
      tone: 'error',
      icon: 'wifiOff',
    };
  }
  if (orbitsStatus.state === 'error') {
    return { message: orbitsStatus.error ?? 'Orbites indisponibles.', tone: 'error', icon: 'satellite' };
  }
  if (orbitsStatus.stale) {
    return {
      message: 'CelesTrak n’a pas pu être mis à jour : orbites en cache utilisées (positions un peu moins précises).',
      tone: 'warning',
      icon: 'satellite',
    };
  }
  if (aircraftStatus.error === AIRCRAFT_WEB_UNAVAILABLE) {
    return { message: 'Avions non disponibles sur le web (OpenSky bloque les navigateurs) : utilise l’app sur téléphone.', tone: 'info', icon: 'aircraft' };
  }
  if (aircraftStatus.state === 'error' && aircraftStatus.error) {
    return { message: `Avions indisponibles (OpenSky) : ${aircraftStatus.error}`, tone: 'warning', icon: 'aircraft' };
  }
  return null;
}
