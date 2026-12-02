import { describe, expect, it } from '@jest/globals';
import { findRepeat, repeatIds } from '../repeatChecker';
import type { WearRecord } from '../../../models/WearRecord';

// findRepeat powers the Planner's "worn or planned again" warning.
describe('findRepeat (Planner repeat warning)', () => {
  const days = [
    { outfitId: 'outfit-1', date: '2026-10-20' },
    { outfitId: 'outfit-1', date: '2026-10-30' },
    { outfitId: 'outfit-2', date: '2026-10-25' },
  ];

  it('finds the same outfit worn 5 days earlier inside a 7-day window', () => {
    expect(findRepeat(days, 'outfit-1', '2026-10-25', 7)).toBe('2026-10-20');
  });

  it('returns null when the closest wear is outside the window', () => {
    expect(findRepeat(days, 'outfit-1', '2026-10-25', 4)).toBeNull();
  });

  it('counts a gap exactly equal to the window as a repeat', () => {
    expect(findRepeat(days, 'outfit-2', '2026-11-01', 7)).toBe('2026-10-25');
    expect(findRepeat(days, 'outfit-2', '2026-11-02', 7)).toBeNull();
  });

  it('picks the closest day when there are several, including planned days after', () => {
    expect(findRepeat(days, 'outfit-1', '2026-10-28', 10)).toBe('2026-10-30');
  });

  it('ignores the same day (that plan is the one being made) and other outfits', () => {
    expect(findRepeat(days, 'outfit-2', '2026-10-25', 7)).toBeNull();
    expect(findRepeat(days, 'outfit-3', '2026-10-25', 7)).toBeNull();
  });

  it('works across a month end', () => {
    const late = [{ outfitId: 'outfit-1', date: '2026-10-29' }];
    expect(findRepeat(late, 'outfit-1', '2026-11-02', 7)).toBe('2026-10-29');
  });
});

// repeatIds marks rows on the Wear history screen.
describe('repeatIds (Wear history)', () => {
  const history: WearRecord[] = [
    { id: 'w3', outfitId: 'outfit-1', wornOn: '2026-10-26' },
    { id: 'w1', outfitId: 'outfit-1', wornOn: '2026-10-20' },
    { id: 'w2', outfitId: 'outfit-2', wornOn: '2026-10-22' },
    { id: 'w4', outfitId: 'outfit-1', wornOn: '2026-11-10' },
  ];

  it('marks only the later wear of an outfit worn twice inside the window', () => {
    expect([...repeatIds(history, 7)]).toEqual(['w3']);
  });

  it('works even when the history is not sorted (the repository sorts newest first)', () => {
    expect(repeatIds([...history].reverse(), 7)).toEqual(new Set(['w3']));
  });

  it('marks nothing with a 1-day window, and more with a bigger one', () => {
    expect(repeatIds(history, 1).size).toBe(0);
    expect(repeatIds(history, 30)).toEqual(new Set(['w3', 'w4']));
  });

  it('returns an empty set for an empty history', () => {
    expect(repeatIds([], 7).size).toBe(0);
  });
});