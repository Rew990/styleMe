import { describe, expect, it } from '@jest/globals';
import { describeWeatherCode, weatherFromTemperature, weatherSummary } from '../weather';
import { parseCurrentWeather } from '../../../services/weather';

describe('weatherFromTemperature', () => {
  it('maps temperatures to Hot, Mild and Cold at the boundaries', () => {
    expect(weatherFromTemperature(31)).toBe('Hot');
    expect(weatherFromTemperature(24)).toBe('Hot');
    expect(weatherFromTemperature(23.9)).toBe('Mild');
    expect(weatherFromTemperature(14)).toBe('Mild');
    expect(weatherFromTemperature(13.9)).toBe('Cold');
    expect(weatherFromTemperature(-5)).toBe('Cold');
  });
});

describe('describeWeatherCode', () => {
  it('groups Open-Meteo codes into words', () => {
    expect(describeWeatherCode(0)).toBe('Clear');
    expect(describeWeatherCode(2)).toBe('Cloudy');
    expect(describeWeatherCode(61)).toBe('Rain');
    expect(describeWeatherCode(73)).toBe('Snow');
    expect(describeWeatherCode(95)).toBe('Thunderstorm');
  });

  it('writes a short summary for the screen', () => {
    expect(weatherSummary(17.6, 3)).toBe('Now near you: 18°C, Cloudy → Mild');
  });
});

describe('parseCurrentWeather', () => {
  it('reads the temperature and code', () => {
    expect(parseCurrentWeather({ current: { temperature_2m: 12.3, weather_code: 61 } })).toEqual({ temperature: 12.3, weatherCode: 61 });
  });

  it('returns null when the temperature is missing', () => {
    expect(parseCurrentWeather({})).toBeNull();
  });
});