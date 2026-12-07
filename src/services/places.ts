// Google API: Google Maps Platform.
// - Places API (New) Text Search finds clothing stores near the user.
//   Docs: https://developers.google.com/maps/documentation/places/web-service/text-search
// - Maps Static API draws them on a map image.
//   Docs: https://developers.google.com/maps/documentation/maps-static/start
// Both use the same key, EXPO_PUBLIC_GOOGLE_MAPS_KEY in .env.
import type { Coords } from './location';

export type Store = {
  id: string;
  name: string;
  address: string;
  location: Coords;
  rating?: number;
  ratingCount?: number;
  openNow?: boolean;
  mapsUrl: string;
};

// Why a search failed. The view model turns each one into a message for the user.
export type PlacesErrorKind = 'missingKey' | 'badKey' | 'notEnabled' | 'quota' | 'network' | 'unknown';

export class PlacesError extends Error {
  constructor(public kind: PlacesErrorKind, message?: string) {
    super(message ?? kind);
  }
}

const SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';

// Only these fields are returned (and billed). Places (New) requires a field mask.
const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.currentOpeningHours.openNow',
  'places.googleMapsUri',
].join(',');

// The part of the searchText response that the app uses.
export type SearchTextResponse = {
  places?: {
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
    rating?: number;
    userRatingCount?: number;
    currentOpeningHours?: { openNow?: boolean };
    googleMapsUri?: string;
  }[];
  error?: { code?: number; status?: string; message?: string };
};

// Keeps only stores that have an id, a name and a position.
export function parseStores(body: SearchTextResponse): Store[] {
  const stores: Store[] = [];
  for (const p of body.places ?? []) {
    const lat = p.location?.latitude;
    const lng = p.location?.longitude;
    const name = p.displayName?.text;
    if (!p.id || !name || typeof lat !== 'number' || typeof lng !== 'number') continue;
    stores.push({
      id: p.id,
      name,
      address: p.formattedAddress ?? '',
      location: { latitude: lat, longitude: lng },
      rating: p.rating,
      ratingCount: p.userRatingCount,
      openNow: p.currentOpeningHours?.openNow,
      mapsUrl: p.googleMapsUri ?? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${p.id}`,
    });
  }
  return stores;
}

// Google's error status -> our error kind.
export function placesErrorKind(httpStatus: number, body: SearchTextResponse): PlacesErrorKind {
  const status = body.error?.status ?? '';
  const message = body.error?.message ?? '';
  if (httpStatus === 429 || status === 'RESOURCE_EXHAUSTED') return 'quota';
  if (/API key not valid|API_KEY_INVALID/i.test(message)) return 'badKey';
  // 403 PERMISSION_DENIED: Places API (New) not enabled, billing off, or the key is restricted.
  if (httpStatus === 403 || status === 'PERMISSION_DENIED') return 'notEnabled';
  return 'unknown';
}

function apiKey(): string {
  const key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY;
  if (!key) throw new PlacesError('missingKey');
  return key;
}

// Text search biased to a circle around the user, e.g. "formal shoes store".
export async function searchStores(query: string, near: Coords, radiusMeters = 5000, pageSize = 8): Promise<Store[]> {
  const key = apiKey();

  let response: Response;
  try {
    response = await fetch(SEARCH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery: query,
        pageSize,
        locationBias: { circle: { center: near, radius: radiusMeters } },
      }),
    });
  } catch {
    throw new PlacesError('network');
  }

  const body = (await response.json().catch(() => ({}))) as SearchTextResponse;
  if (!response.ok) throw new PlacesError(placesErrorKind(response.status, body), body.error?.message);
  return parseStores(body);
}

// A Maps Static API image URL: the user as a blue dot and each store as a numbered orange pin.
export function staticMapUrl(user: Coords, stores: Store[], key = process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? ''): string {
  const point = (c: Coords) => `${c.latitude.toFixed(5)},${c.longitude.toFixed(5)}`;
  const params = [
    'size=640x320',
    'scale=2',
    `markers=${encodeURIComponent(`color:blue|size:small|${point(user)}`)}`,
    // Only 9 single-character labels look good on a pin.
    ...stores.slice(0, 9).map((s, i) => `markers=${encodeURIComponent(`color:orange|label:${i + 1}|${point(s.location)}`)}`),
    `key=${encodeURIComponent(key)}`,
  ];
  return `https://maps.googleapis.com/maps/api/staticmap?${params.join('&')}`;
}