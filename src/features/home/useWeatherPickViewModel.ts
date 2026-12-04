import { useCallback, useEffect, useState } from 'react';
import { getItems } from '@/features/wardrobe/repository';
import { getLocalWeather } from '@/features/outfits/repository';
import { suggestOutfits, type Suggestion } from '@/features/outfits/recommendationEngine';
import { weatherFromTemperature, weatherSummary } from '@/features/outfits/weather';
import { outfitShareText } from '@/features/outfits/shareText';
import { hasLocationPermission, LocationError, locationErrorMessage } from '@/services/location';
import { shareText } from '@/services/share';

type Status = 'idle' | 'loading' | 'ready' | 'empty' | 'error';

const OCCASION = 'Casual'; // everyday pick for the Home screen

// Home card: today's weather where the user is, and the best Casual outfit for it.
export function useWeatherPickViewModel() {
  const [status, setStatus] = useState<Status>('idle');
  const [weather, setWeather] = useState<string | null>(null); // Hot / Mild / Cold
  const [note, setNote] = useState<string | null>(null); // "Now near you: 18°C, Cloudy → Mild"
  const [pick, setPick] = useState<Suggestion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const local = await getLocalWeather();
      const w = weatherFromTemperature(local.temperature);
      setWeather(w);
      setNote(weatherSummary(local.temperature, local.weatherCode));
      const best = suggestOutfits(await getItems(), OCCASION, w, 1)[0] ?? null;
      setPick(best);
      setStatus(best ? 'ready' : 'empty');
    } catch (e) {
      setError(
        e instanceof LocationError
          ? locationErrorMessage(e.kind)
          : 'Could not get the weather. Check your internet connection.'
      );
      setStatus('error');
    }
  }, []);

  // Load by itself only if location is already allowed, so opening Home never shows a popup.
  useEffect(() => {
    hasLocationPermission().then((allowed) => {
      if (allowed) load();
    });
  }, [load]);

  async function share() {
    if (!pick) return;
    const ok = await shareText(outfitShareText(`${OCCASION} · ${weather} day`, pick.items, note ?? undefined));
    if (!ok) setError('Could not open the share menu.');
  }

  return { status, occasion: OCCASION, weather, note, pick, error, load, share };
}
