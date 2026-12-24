import type { ThemeColor } from '@/designSystem/abstracts/colors';
import type { Launch } from '@/utils/launchParser';
import { formatClock } from '@/utils/satelliteFormat';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const PRECISE_CODES = ['SEC', 'MIN', 'HR'];

const STATUSES: Record<string, { label: string; color: ThemeColor }> = {
  Go: { label: 'Confirmé', color: 'accentGreen' },
  TBC: { label: 'À confirmer', color: 'categoryStation' },
  TBD: { label: 'Date à définir', color: 'textLight' },
  Hold: { label: 'Suspendu', color: 'accentOrange' },
  'In Flight': { label: 'En vol', color: 'accentOrange' },
};

const PRECISIONS: Record<string, string> = {
  HALF: 'à la demi-journée près',
  DAY: 'au jour près',
  WK: 'à la semaine près',
  MONTH: 'au mois près',
};

const MISSION_TYPES: Record<string, string> = {
  Communications: 'Télécommunications',
  'Earth Science': 'Observation de la Terre',
  'Government/Top Secret': 'Gouvernementale',
  Resupply: 'Ravitaillement',
  'Human Exploration': 'Vol habité',
  Navigation: 'Navigation',
  'Planetary Science': 'Exploration planétaire',
  Astrophysics: 'Astrophysique',
  'Test Flight': 'Vol d’essai',
  Tourism: 'Tourisme spatial',
  'Dedicated Rideshare': 'Lancement groupé',
  Technology: 'Technologie',
  Unknown: 'Non communiquée',
};

const ORBITS: Record<string, string> = {
  'Low Earth Orbit': 'Orbite basse',
  'Medium Earth Orbit': 'Orbite moyenne',
  'Geostationary Orbit': 'Géostationnaire',
  'Geostationary Transfer Orbit': 'Transfert géostationnaire',
  'Sun-Synchronous Orbit': 'Héliosynchrone',
  'Polar Orbit': 'Polaire',
  Suborbital: 'Suborbitale',
  'Lunar Orbit': 'Orbite lunaire',
  Heliocentric: 'Héliocentrique',
  Unknown: 'Non communiquée',
};

export function countdownParts(net: number, now: number) {
  const remaining = Math.max(0, net - now);
  const days = Math.floor(remaining / DAY_MS);
  const hours = Math.floor((remaining % DAY_MS) / HOUR_MS);
  return [
    { value: pad(days), label: days > 1 ? 'jours' : 'jour' },
    { value: pad(hours), label: hours > 1 ? 'heures' : 'heure' },
    { value: pad(Math.floor((remaining % HOUR_MS) / MINUTE_MS)), label: 'min' },
  ];
}

export function formatLaunchDelay(net: number, now: number) {
  const remaining = net - now;
  if (remaining <= 0) return 'en cours';
  if (remaining >= 2 * DAY_MS) return `dans ${Math.floor(remaining / DAY_MS)} j`;
  if (remaining >= HOUR_MS) return `dans ${Math.floor(remaining / HOUR_MS)} h`;
  return `dans ${Math.ceil(remaining / MINUTE_MS)} min`;
}

export function launchStatus(status: string) {
  return STATUSES[status] ?? { label: status, color: 'textLight' as ThemeColor };
}

export function isPreciseTime({ precision }: Launch) {
  return precision === null || PRECISE_CODES.includes(precision);
}

export function formatLaunchDate({ net, precision }: Launch) {
  const options: Intl.DateTimeFormatOptions =
    precision === 'MONTH' ? { month: 'long', year: 'numeric' } : { weekday: 'long', day: 'numeric', month: 'long' };
  const day = new Date(net).toLocaleDateString('fr-FR', options);
  const approximation = precision && PRECISIONS[precision];
  return approximation ? `${day}, ${approximation}` : `${day} à ${formatClock(net)}`;
}

export function formatWindow({ windowStart, windowEnd }: Launch) {
  if (windowStart === null || windowEnd === null || windowEnd <= windowStart) return null;
  return `${formatClock(windowStart)} → ${formatClock(windowEnd)}`;
}

export function missionTypeLabel(type: string) {
  return MISSION_TYPES[type] ?? type;
}

export function orbitLabel(orbit: string) {
  return ORBITS[orbit] ?? orbit;
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}
