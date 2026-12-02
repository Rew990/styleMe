import { describe, expect, it } from '@jest/globals';
import { buildTutorialQuery, isFresh, ONE_DAY_MS, pruneCache } from '../tutorials';

const item = { name: 'My jeans', category: 'Bottom', color: 'Navy', occasion: 'Casual' };
const now = new Date('2026-12-01T12:00:00.000Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();

describe('buildTutorialQuery', () => {
  it('builds a styling search from the color, category and occasion', () => {
    expect(buildTutorialQuery(item, 'style')).toBe('how to style navy bottom casual outfit');
  });

  it('builds a makeup search from the color and occasion', () => {
    expect(buildTutorialQuery(item, 'makeup')).toBe('makeup look for navy casual outfit');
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
