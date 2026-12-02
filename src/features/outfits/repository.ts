import { readJson, writeJson } from '@/services/fileStorage';
import type { Outfit } from '@/models/Outfit';
import { getCurrentCoords, type Coords } from '@/services/location';
import { getCurrentWeather } from '@/services/weather';
import { searchStores, type Store } from '@/services/places';

// The fields the builder fills in. The rest are set here.
export type NewOutfit = Pick<Outfit, 'name' | 'itemIds' | 'occasion'>;

export async function getOutfits(): Promise<Outfit[]> {
  const outfits = await readJson<Outfit[]>('outfits');
  // Favorites first, then newest first.
  return [...outfits].sort(
    (a, b) => Number(b.isFavorite) - Number(a.isFavorite) || b.createdAt.localeCompare(a.createdAt)
  );
}

export async function getOutfit(id: string): Promise<Outfit | null> {
  const outfits = await readJson<Outfit[]>('outfits');
  return outfits.find((o) => o.id === id) ?? null;
}

export async function addOutfit(fields: NewOutfit): Promise<Outfit> {
  const outfits = await readJson<Outfit[]>('outfits');
  const outfit: Outfit = {
    ...fields,
    id: `outfit-${Date.now()}`,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  };
  await writeJson('outfits', [...outfits, outfit]);
  return outfit;
}

export async function updateOutfit(id: string, fields: NewOutfit): Promise<void> {
  const outfits = await readJson<Outfit[]>('outfits');
  await writeJson('outfits', outfits.map((o) => (o.id === id ? { ...o, ...fields } : o)));
}

export async function toggleFavorite(id: string): Promise<void> {
  const outfits = await readJson<Outfit[]>('outfits');
  await writeJson('outfits', outfits.map((o) => (o.id === id ? { ...o, isFavorite: !o.isFavorite } : o)));
}

export async function deleteOutfit(id: string): Promise<void> {
  const outfits = await readJson<Outfit[]>('outfits');
  await writeJson('outfits', outfits.filter((o) => o.id !== id));
}


// ---- Shaza CW2: local weather ----
// The view model calls this, never the services directly.
export type LocalWeather = { coords: Coords; temperature: number; weatherCode: number };

export async function getLocalWeather(): Promise<LocalWeather> {
  const coords = await getCurrentCoords();
  const { temperature, weatherCode } = await getCurrentWeather(coords);
  return { coords, temperature, weatherCode };
}

export async function findNearbyStores(query: string): Promise<{ coords: Coords; stores: Store[] }> {
  const coords = await getCurrentCoords();
  return { coords, stores: await searchStores(query, coords) };
}