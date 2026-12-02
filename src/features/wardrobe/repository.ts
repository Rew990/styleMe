import { deletePhoto, readJson, savePhoto, writeJson } from '../../services/fileStorage';
import { ClothingItem } from '../../models/ClothingItem';
import { searchVideos, Video } from '../../services/youtube';
import { isFresh, pruneCache, TutorialCache } from './tutorials';

// The fields the Add Item form fills in. The rest are set here.
export type NewItem = Omit<ClothingItem, 'id' | 'timesWorn' | 'createdAt'>;

export async function getItems(): Promise<ClothingItem[]> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // newest first
}

export async function getItem(id: string): Promise<ClothingItem | null> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  return items.find((i) => i.id === id) ?? null;
}

// photoUri is the temporary uri from the camera or gallery. The photo is copied
// into the app's images folder, named after the new item's id.
export async function addItem(fields: NewItem, photoUri?: string | null): Promise<ClothingItem> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  const id = `item-${Date.now()}`;
  const imageUri = photoUri ? await savePhoto(photoUri, id) : fields.imageUri;
  const item: ClothingItem = {
    ...fields,
    imageUri,
    id,
    timesWorn: 0,
    createdAt: new Date().toISOString(),
  };
  await writeJson('wardrobe', [...items, item]);
  return item;
}

// Edit an item. Keeps its id, timesWorn and createdAt, and replaces the form fields.
// newPhotoUri: undefined keeps the current photo, null removes it, a uri replaces it.
export async function updateItem(id: string, fields: NewItem, newPhotoUri?: string | null): Promise<ClothingItem> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  const existing = items.find((i) => i.id === id);
  if (!existing) throw new Error('This item no longer exists');

  let imageUri = existing.imageUri;
  if (newPhotoUri !== undefined) {
    // A new file name each time, so the phone does not show the old cached picture.
    imageUri = newPhotoUri ? await savePhoto(newPhotoUri, `${id}-${Date.now()}`) : '';
    deletePhoto(existing.imageUri);
  }

  const updated: ClothingItem = { ...existing, ...fields, imageUri };
  await writeJson('wardrobe', items.map((i) => (i.id === id ? updated : i)));
  return updated;
}

export async function markWorn(id: string): Promise<ClothingItem | null> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  const updated = items.map((i) => (i.id === id ? { ...i, timesWorn: i.timesWorn + 1 } : i));
  await writeJson('wardrobe', updated);
  return updated.find((i) => i.id === id) ?? null;
}

export async function deleteItem(id: string): Promise<void> {
  const items = await readJson<ClothingItem[]>('wardrobe');
  const item = items.find((i) => i.id === id);
  if (item) deletePhoto(item.imageUri);
  await writeJson('wardrobe', items.filter((i) => i.id !== id));
}

// Tutorials come from YouTube, but each search is kept in tutorials.json for a day.
// Opening the same item again reads the cache and costs no API quota.

export async function getTutorials(query: string): Promise<Video[]> {
  const cache = await readJson<TutorialCache>('tutorials');
  const cached = cache[query];
  if (cached && isFresh(cached.fetchedAt)) return cached.videos;

  const videos = await searchVideos(query);
  const next = pruneCache(cache);
  next[query] = { fetchedAt: new Date().toISOString(), videos };
  await writeJson('tutorials', next);
  return videos;
}
