export type Launch = {
  id: string;
  net: number;
  windowStart: number | null;
  windowEnd: number | null;
  precision: string | null;
  status: string;
  rocket: string;
  mission: string;
  missionType: string | null;
  missionDescription: string | null;
  orbit: string | null;
  provider: string;
  location: string;
  pad: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  image: string | null;
  thumbnail: string | null;
  mapImage: string | null;
  videoUrl: string | null;
  live: boolean;
  probability: number | null;
  weather: string | null;
  orbitalCountYear: number | null;
};

export type LaunchPeriod = 'week' | 'month' | 'all';

export type LaunchFilters = {
  provider: string;
  period: LaunchPeriod;
};
