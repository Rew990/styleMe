import { useEffect, useRef, useState } from 'react';
import { getItems } from '@/features/wardrobe/repository';
import { LocationError, locationErrorMessage } from '@/services/location';
import { buzz, watchShakes } from '@/services/motion';
import { shareText } from '@/services/share';
import { outfitShareText } from './shareText';
import { addOutfit, getLocalWeather } from './repository';
import { Suggestion, suggestOutfits } from './recommendationEngine';
import { findMissingPieces } from './missingPieces';
import { rotate } from './shake';
import { weatherFromTemperature, weatherSummary } from './weather';

export function useSuggestionsViewModel() {
  const [occasion, setOccasion] = useState('Casual');
  const [weather, setWeather] = useState('Mild');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searched, setSearched] = useState(false); // false until the first search
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [missing, setMissing] = useState<string[]>([]); // categories with no matching item
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Local weather (Shaza CW2: location + Open-Meteo).
  const [locating, setLocating] = useState(false);
  const [weatherNote, setWeatherNote] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  
  // Shake to shuffle (Shaza CW2: motion sensor + vibration).
  // The ref lets the sensor callback see the latest list without re-subscribing.
  const countRef = useRef(0);
  countRef.current = suggestions.length;

  useEffect(() => {
    const stop = watchShakes(() => {
      if (countRef.current < 2) return; // nothing to shuffle
      buzz('tap');
      setSuggestions((list) => rotate(list));
    });
    return stop; // stop listening when the screen closes
  }, []);

  async function findOutfits() {
    setLoading(true);
    setError(null);
    try {
      const items = await getItems();
      setSuggestions(suggestOutfits(items, occasion, weather));
      setMissing(findMissingPieces(items, occasion, weather));
      setSavedIds([]);
      setSearched(true);
    } catch {
      setError('Could not load your wardrobe');
    } finally {
      setLoading(false);
    }
  }

  // Reads the phone's location, gets the temperature there and picks Hot / Mild / Cold.
  async function detectWeather() {
    setLocating(true);
    setWeatherError(null);
    try {
      const local = await getLocalWeather();
      setWeather(weatherFromTemperature(local.temperature));
      setWeatherNote(weatherSummary(local.temperature, local.weatherCode));
    } catch (e) {
      setWeatherNote(null);
      setWeatherError(
        e instanceof LocationError
          ? locationErrorMessage(e.kind)
          : 'Could not get the weather. Check your internet connection, or pick the weather yourself.'
      );
    } finally {
      setLocating(false);
    }
  }

  // Picking a chip by hand replaces the automatic weather.
  function chooseWeather(value: string) {
    setWeather(value);
    setWeatherNote(null);
  }

  async function save(suggestion: Suggestion) {
    try {
      await addOutfit({
        name: `${occasion} · ${weather} day`,
        itemIds: suggestion.items.map((i) => i.id),
        occasion,
      });
      setSavedIds((ids) => [...ids, suggestion.id]);
            buzz('success');
    } catch {
      setError('Could not save the outfit. Try again.');
    }
  }
  async function share(suggestion: Suggestion) {
    const ok = await shareText(outfitShareText(`${occasion} · ${weather} day`, suggestion.items, weatherNote ?? undefined));
    if (!ok) setError('Could not open the share menu.');
  }

  return {
    occasion, setOccasion, weather, setWeather: chooseWeather,
    suggestions, searched, savedIds, missing, loading, error,
    locating, weatherNote, weatherError, detectWeather,
    findOutfits, save, share,
  };
}