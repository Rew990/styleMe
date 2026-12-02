import { describe, expect, it } from '@jest/globals';
import type { ClothingItem } from '@/models/ClothingItem';
import { colorsMatch, suggestOutfits } from '../recommendationEngine';

// A clothing item with sensible defaults, so each test only states what matters.
function item(id: string, fields: Partial<ClothingItem>): ClothingItem {
  return {
    id, name: id, category: 'Top', color: 'White', season: 'All', occasion: 'Casual',
    imageUri: '', timesWorn: 0, createdAt: '2026-10-01T09:00:00.000Z', ...fields,
  };
}

describe('colorsMatch', () => {
  it('accepts neutrals plus up to 2 other colours', () => {
    expect(colorsMatch(['White', 'Black', 'Navy'])).toBe(true);
    expect(colorsMatch(['Red', 'Blue', 'White'])).toBe(true);
  });

  it('rejects 3 non-neutral colours', () => {
    expect(colorsMatch(['Red', 'Green', 'Yellow'])).toBe(false);
  });
});

describe('suggestOutfits', () => {
  const wardrobe = [
    item('top', { category: 'Top', color: 'White' }),
    item('jeans', { category: 'Bottom', color: 'Blue' }),
    item('sneakers', { category: 'Shoes', color: 'White', timesWorn: 5 }),
    item('boots', { category: 'Shoes', color: 'Black' }),
    item('coat', { category: 'Outerwear', color: 'Beige', season: 'Winter' }),
    item('sandals', { category: 'Shoes', color: 'Brown', season: 'Summer' }),
    item('suit', { category: 'Bottom', color: 'Black', occasion: 'Formal' }),
  ];

  it('builds top + bottom + shoes for the occasion, least worn first', () => {
    const result = suggestOutfits(wardrobe, 'Casual', 'Mild');
    expect(result.map((s) => s.id)).toEqual(['top+jeans+boots', 'top+jeans+sneakers']);
  });

  it('adds outerwear in Cold weather and leaves out summer-only items', () => {
    const result = suggestOutfits(wardrobe, 'Casual', 'Cold');
    expect(result[0].items.map((i) => i.id)).toEqual(['top', 'jeans', 'boots', 'coat']);
    expect(result.some((s) => s.items.some((i) => i.id === 'sandals'))).toBe(false);
  });

  it('returns nothing when a category is missing for the occasion', () => {
    expect(suggestOutfits(wardrobe, 'Formal', 'Mild')).toEqual([]);
  });

  it('stops at the max number of suggestions', () => {
    expect(suggestOutfits(wardrobe, 'Casual', 'Hot', 1)).toHaveLength(1);
  });
});