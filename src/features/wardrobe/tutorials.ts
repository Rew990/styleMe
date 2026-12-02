// Pure helpers for the YouTube tutorials on Item Details. No storage or network here,
// so they are easy to unit test.
import { ClothingItem } from '../../models/ClothingItem';
import { Video } from '../../services/youtube';

export type TutorialKind = 'style' | 'makeup';

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// What is stored in tutorials.json: one entry per search text.
export type TutorialCache = Record<string, { fetchedAt: string; videos: Video[] }>;

// The search text for an item, e.g. "how to style black top casual outfit".
export function buildTutorialQuery(item: Pick<ClothingItem, 'name' | 'category' | 'color' | 'occasion'>, kind: TutorialKind): string {
  const color = item.color.toLowerCase();
  const occasion = item.occasion.toLowerCase();
  if (kind === 'makeup') return `makeup look for ${color} ${occasion} outfit`;
  return `how to style ${color} ${item.category.toLowerCase()} ${occasion} outfit`;
}

// True while a cached search is less than a day old.
export function isFresh(fetchedAt: string, now: Date = new Date()): boolean {
  const age = now.getTime() - new Date(fetchedAt).getTime();
  return age >= 0 && age < ONE_DAY_MS;
}

// Drops entries older than a day, so the cache file does not keep growing.
export function pruneCache(cache: TutorialCache, now: Date = new Date()): TutorialCache {
  const kept: TutorialCache = {};
  for (const [query, entry] of Object.entries(cache)) {
    if (isFresh(entry.fetchedAt, now)) kept[query] = entry;
  }
  return kept;
}
