import { describe, expect, it } from '@jest/globals';
import { buildTutorialQuery, describeItem, isFresh, ONE_DAY_MS, pruneCache } from '../tutorials';

const item = { name: 'Watch', category: 'Accessory', color: 'Silver' };
const now = new Date('2026-12-01T12:00:00.000Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

describe('buildTutorialQuery', () => {
  it('builds a styling search from the color, item name and category', () => {
    expect(buildTutorialQuery(item, 'style')).toBe('how to style silver watch accessory');
  });

  it('builds a makeup search for the same item', () => {
    expect(buildTutorialQuery(item, 'makeup')).toBe('makeup look to match silver watch accessory');
  });
});

describe('describeItem', () => {
  it('puts the color, the item name and the category together', () => {
    expect(describeItem({ name: 'Leather bag', category: 'Accessory', color: 'Brown' })).toBe('brown leather bag accessory');
  });

  it('does not repeat the color or category when the name already has them', () => {
    expect(describeItem({ name: 'Black blazer', category: 'Outerwear', color: 'Black' })).toBe('black blazer jacket');
    expect(describeItem({ name: 'Pink scarf', category: 'Scarves', color: 'Pink' })).toBe('pink scarf');
  });

  it('tidies capitals and extra spaces in the name', () => {
    expect(describeItem({ name: '  Gold   Hoop Earrings ', category: 'Accessory', color: 'Yellow' })).toBe('yellow gold hoop earrings accessory');
  });
});

describe('isFresh (one-day cache)', () => {
  it('is fresh one hour later', () => {
    expect(isFresh(hoursAgo(1), now)).toBe(true);
  });

  it('is stale after 24 hours', () => {
    expect(isFresh(hoursAgo(24), now)).toBe(false);
  });

  it('is stale if the saved time is in the future (clock changed)', () => {
    expect(isFresh(new Date(now.getTime() + ONE_DAY_MS).toISOString(), now)).toBe(false);
  });
});

describe('pruneCache', () => {
  it('keeps fresh entries and drops old ones', () => {
    const cache = {
      fresh: { fetchedAt: hoursAgo(2), videos: [] },
      old: { fetchedAt: hoursAgo(30), videos: [] },
    };
    expect(Object.keys(pruneCache(cache, now))).toEqual(['fresh']);
  });
});
