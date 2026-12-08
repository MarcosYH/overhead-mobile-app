import type { UserLocation } from '@/types/sky';

/** Fallback when the user refuses the GPS: pick a city by hand. */
export const CITIES: UserLocation[] = [
  { label: 'Toulon', latitude: 43.1242, longitude: 5.928, source: 'manual' },
  { label: 'Marseille', latitude: 43.2965, longitude: 5.3698, source: 'manual' },
  { label: 'Nice', latitude: 43.7102, longitude: 7.262, source: 'manual' },
  { label: 'Montpellier', latitude: 43.6108, longitude: 3.8767, source: 'manual' },
  { label: 'Lyon', latitude: 45.764, longitude: 4.8357, source: 'manual' },
  { label: 'Paris', latitude: 48.8566, longitude: 2.3522, source: 'manual' },
  { label: 'Bordeaux', latitude: 44.8378, longitude: -0.5792, source: 'manual' },
  { label: 'Toulouse', latitude: 43.6047, longitude: 1.4442, source: 'manual' },
  { label: 'Nantes', latitude: 47.2184, longitude: -1.5536, source: 'manual' },
  { label: 'Lille', latitude: 50.6292, longitude: 3.0573, source: 'manual' },
  { label: 'Strasbourg', latitude: 48.5734, longitude: 7.7521, source: 'manual' },
  { label: 'Bruxelles', latitude: 50.8503, longitude: 4.3517, source: 'manual' },
  { label: 'Genève', latitude: 46.2044, longitude: 6.1432, source: 'manual' },
  { label: 'Montréal', latitude: 45.5019, longitude: -73.5674, source: 'manual' },
];
