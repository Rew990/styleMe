// Turns a temperature into the app's weather choice (Hot / Mild / Cold in options.ts).
// Pure functions, so they are unit tested.

export const HOT_FROM = 24; // °C and above is Hot
export const MILD_FROM = 14; // °C and above (below HOT_FROM) is Mild, below it is Cold

export function weatherFromTemperature(celsius: number): 'Hot' | 'Mild' | 'Cold' {
  if (celsius >= HOT_FROM) return 'Hot';
  if (celsius >= MILD_FROM) return 'Mild';
  return 'Cold';
}

// Open-Meteo WMO weather codes, grouped into a few words for the user.
export function describeWeatherCode(code: number): string {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Cloudy';
  if (code === 45 || code === 48) return 'Foggy';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'Rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Mixed';
}

// e.g. "Now near you: 18°C, Cloudy → Mild"
export function weatherSummary(celsius: number, code: number): string {
  return `Now near you: ${Math.round(celsius)}°C, ${describeWeatherCode(code)} → ${weatherFromTemperature(celsius)}`;
}