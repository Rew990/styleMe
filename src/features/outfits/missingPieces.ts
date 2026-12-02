// Which piece is missing when no outfit can be suggested, and what to search for in stores.
// Pure functions, so they are unit tested.
import type { ClothingItem } from '@/models/ClothingItem';
import type { Coords } from '@/services/location';
import { WEATHER_SEASONS } from './options';

// The categories recommendationEngine needs for one outfit. Cold weather also wants outerwear.
export function neededCategories(weather: string): string[] {
  return weather === 'Cold' ? ['Top', 'Bottom', 'Shoes', 'Outerwear'] : ['Top', 'Bottom', 'Shoes'];
}

// Categories with no item that fits this occasion and weather.
export function findMissingPieces(items: ClothingItem[], occasion: string, weather: string): string[] {
  const seasons = WEATHER_SEASONS[weather] ?? ['All'];
  const fits = items.filter((i) => i.occasion === occasion && seasons.includes(i.season));
  return neededCategories(weather).filter((category) => !fits.some((i) => i.category === category));
}

const SEARCH_WORDS: Record<string, string> = {
  Top: 'tops',
  Bottom: 'trousers',
  Shoes: 'shoes',
  Outerwear: 'jackets and coats',
  Dress: 'dresses',
  Accessory: 'accessories',
  Scarves: 'scarves',
};

// e.g. ('Shoes', 'Formal') -> "formal shoes store"
export function storeSearchQuery(category: string, occasion: string): string {
  const what = SEARCH_WORDS[category] ?? category.toLowerCase();
  const style = occasion === 'HomeWear' ? 'loungewear' : occasion.toLowerCase();
  return `${style} ${what} store`;
}

// Straight-line distance in km (haversine formula).
export function distanceKm(a: Coords, b: Coords): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// "350 m" under 1 km, otherwise "2.4 km".
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toFixed(1)} km`;
}
