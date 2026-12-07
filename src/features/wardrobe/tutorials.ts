// Pure helpers for the YouTube tutorials on Item Details. No storage or network here,
// so they are easy to unit test.
import { ClothingItem } from '../../models/ClothingItem';
import { Video } from '../../services/youtube';

export type TutorialKind = 'style' | 'makeup';

export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// What is stored in tutorials.json: one entry per search text.
export type TutorialCache = Record<string, { fetchedAt: string; videos: Video[] }>;

// Plain words YouTube understands for each category in options.ts.
const CATEGORY_WORDS: Record<string, string> = {
  Top: 'top',
  Bottom: 'bottoms',
  Outerwear: 'jacket',
  Dress: 'dress',
  Shoes: 'shoes',
  Accessory: 'accessory',
  Scarves: 'scarf',
};

// The item in search words: color + name + category, e.g. "silver watch accessory".
// The name says the most (an Accessory could be a bag, a watch or a belt), and the
// color and category are left out only when the name already says them.
export function describeItem(item: Pick<ClothingItem, 'name' | 'category' | 'color'>): string {
  const name = item.name.trim().toLowerCase().replace(/\s+/g, ' ');
  const color = item.color.toLowerCase();
  const category = CATEGORY_WORDS[item.category] ?? '';
  const words = [];
  if (!name.includes(color)) words.push(color);
  words.push(name);
  if (category && !name.includes(category)) words.push(category);
  return words.join(' ');
}

// The search text for an item, e.g. "how to style silver watch accessory".
export function buildTutorialQuery(item: Pick<ClothingItem, 'name' | 'category' | 'color'>, kind: TutorialKind): string {
  if (kind === 'makeup') return `makeup look to match ${describeItem(item)}`;
  return `how to style ${describeItem(item)}`;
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
