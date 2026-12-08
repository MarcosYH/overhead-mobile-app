import type { Coordinates } from '@/types/sky';

import { fetchJson } from './http';

const API_URL = 'https://api.open-meteo.com/v1/forecast';

export type CloudForecast = {
  /** Cloud cover right now, in % */
  current: number;
  /** Hourly forecast for the next 3 days (UTC hours) */
  hourly: { time: number; cloudCover: number }[];
  updatedAt: number;
};

type OpenMeteoResponse = {
  current: { time: string; cloud_cover: number };
  hourly: { time: string[]; cloud_cover: number[] };
};

export async function fetchCloudCover({ latitude, longitude }: Coordinates): Promise<CloudForecast> {
  const query = new URLSearchParams({
    latitude: latitude.toFixed(3),
    longitude: longitude.toFixed(3),
    current: 'cloud_cover',
    hourly: 'cloud_cover',
    forecast_days: '3',
    timezone: 'GMT',
  });
  const data = await fetchJson<OpenMeteoResponse>(`${API_URL}?${query}`);
  return {
    current: data.current.cloud_cover,
    hourly: data.hourly.time.map((time, i) => ({
      time: Date.parse(`${time}Z`),
      cloudCover: data.hourly.cloud_cover[i],
    })),
    updatedAt: Date.now(),
  };
}

/** Forecast cloud cover at a given date (closest hour), or the current one as a fallback. */
export function cloudCoverAt(forecast: CloudForecast, date: Date): number {
  let best = forecast.current;
  let bestGap = Infinity;
  for (const hour of forecast.hourly) {
    const gap = Math.abs(hour.time - date.getTime());
    if (gap < bestGap) {
      bestGap = gap;
      best = hour.cloudCover;
    }
  }
  return bestGap <= 90 * 60_000 ? best : forecast.current;
}

export function describeClouds(cover: number): { label: string; visible: boolean } {
  if (cover < 25) return { label: 'ciel dégagé', visible: true };
  if (cover < 60) return { label: 'quelques nuages', visible: true };
  if (cover < 85) return { label: 'nuageux', visible: false };
  return { label: 'couvert', visible: false };
}
