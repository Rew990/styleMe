import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { LocationError, locationErrorMessage, type Coords } from '@/services/location';
import { PlacesError, staticMapUrl, type PlacesErrorKind, type Store } from '@/services/places';
import { findNearbyStores } from './repository';
import { distanceKm, formatDistance, storeSearchQuery } from './missingPieces';

export type StoreRow = Store & { distance: string };

type Status = 'loading' | 'ready' | 'empty' | 'error';

export function placesErrorMessage(kind: PlacesErrorKind): string {
  switch (kind) {
    case 'missingKey':
      return 'The Google Maps key is missing. Add EXPO_PUBLIC_GOOGLE_MAPS_KEY to .env and restart Expo.';
    case 'badKey':
      return 'The Google Maps key is not valid. Check EXPO_PUBLIC_GOOGLE_MAPS_KEY in .env.';
    case 'notEnabled':
      return 'Store search is not turned on. Enable "Places API (New)" and billing in Google Cloud.';
    case 'quota':
      return 'Too many store searches right now. Try again in a minute.';
    case 'network':
      return 'No internet connection. Check it and try again.';
    default:
      return 'Could not search for stores. Try again.';
  }
}

// Stores near the user that sell the missing piece, nearest first.
export function useNearbyStoresViewModel(category: string, occasion: string) {
  const query = storeSearchQuery(category, occasion);
  const [status, setStatus] = useState<Status>('loading');
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const { coords, stores: found } = await findNearbyStores(query);
      const rows = withDistance(coords, found);
      setStores(rows);
      setMapUrl(rows.length ? staticMapUrl(coords, rows) : null);
      setStatus(rows.length ? 'ready' : 'empty');
    } catch (e) {
      setError(
        e instanceof LocationError ? locationErrorMessage(e.kind)
        : e instanceof PlacesError ? placesErrorMessage(e.kind)
        : 'Could not search for stores. Try again.'
      );
      setStatus('error');
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  // Opens the store in the Google Maps app (or the browser if the app is not installed).
  async function openStore(store: Store) {
    try {
      await Linking.openURL(store.mapsUrl);
    } catch {
      setError('Could not open Google Maps.');
    }
  }

  return { query, status, stores, mapUrl, error, retry: load, openStore };
}

function withDistance(from: Coords, stores: Store[]): StoreRow[] {
  return stores
    .map((s) => ({ s, km: distanceKm(from, s.location) }))
    .sort((a, b) => a.km - b.km)
    .map(({ s, km }) => ({ ...s, distance: formatDistance(km) }));
}