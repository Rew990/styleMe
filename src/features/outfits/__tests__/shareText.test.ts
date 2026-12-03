import { describe, expect, it } from '@jest/globals';
import type { ClothingItem } from '@/models/ClothingItem';
import { outfitShareText } from '../shareText';

const shirt: ClothingItem = {
  id: 'i1', name: 'White T-shirt', category: 'Top', color: 'White', season: 'All', occasion: 'Casual',
  imageUri: '', timesWorn: 0, createdAt: '2026-10-01T09:00:00.000Z',
};

describe('outfitShareText', () => {
  it('lists each piece under the outfit name', () => {
    expect(outfitShareText('Weekend', [shirt])).toBe(
      '👗 My outfit: Weekend\n• White T-shirt (White top)\n\nPlanned with StyleMe ✨'
    );
  });

  it('adds the weather line when there is one', () => {
    expect(outfitShareText('Weekend', [shirt], '18°C, Cloudy')).toContain('Weekend\n18°C, Cloudy\n• White T-shirt');
  });

  it('still makes a message when the pieces were deleted', () => {
    expect(outfitShareText('Old look', [])).toContain('(no pieces)');
  });
});