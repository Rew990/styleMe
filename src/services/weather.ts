// Current temperature from Open-Meteo (free, no API key).
// Docs: https://open-meteo.com/en/docs
import type { Coords } from './location';

export type CurrentWeather = { temperature: number; weatherCode: number };

export class WeatherError extends Error {
  constructor(public kind: 'network' | 'unknown') {
    super(kind);
  }
}

type ForecastResponse = { current?: { temperature_2m?: number; weather_code?: number } };

// Keeps only the two numbers the app uses. Returns null if they are missing.
export function parseCurrentWeather(body: ForecastResponse): CurrentWeather | null {
  const t = body.current?.temperature_2m;
  if (typeof t !== 'number') return null;
  return { temperature: t, weatherCode: body.current?.weather_code ?? 0 };
}

export async function getCurrentWeather({ latitude, longitude }: Coords): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(3),
    longitude: longitude.toFixed(3),
    current: 'temperature_2m,weather_code',
  });

  let response: Response;
  try {
    response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  } catch {
    throw new WeatherError('network');
  }
  if (!response.ok) throw new WeatherError('unknown');

  const weather = parseCurrentWeather((await response.json().catch(() => ({}))) as ForecastResponse);
  if (!weather) throw new WeatherError('unknown');
  return weather;
}