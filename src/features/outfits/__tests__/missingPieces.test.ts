import { describe, expect, it } from '@jest/globals';
import type { ClothingItem } from '@/models/ClothingItem';
import { distanceKm, findMissingPieces, formatDistance, storeSearchQuery } from '../missingPieces';

function item(id: string, fields: Partial<ClothingItem>): ClothingItem {
  return {
    id, name: id, category: 'Top', color: 'White', season: 'All', occasion: 'Formal',
    imageUri: '', timesWorn: 0, createdAt: '2026-10-01T09:00:00.000Z', ...fields,
  };
}

describe('findMissingPieces', () => {
  const wardrobe = [
    item('shirt', { category: 'Top' }),
    item('trousers', { category: 'Bottom', color: 'Black' }),
    item('sandals', { category: 'Shoes', season: 'Summer' }),
  ];

  it('finds shoes missing when the only shoes are for summer', () => {
    expect(findMissingPieces(wardrobe, 'Formal', 'Mild')).toEqual(['Shoes']);
  });

  it('also asks for outerwear in Cold weather', () => {
    expect(findMissingPieces(wardrobe, 'Formal', 'Cold')).toEqual(['Shoes', 'Outerwear']);
  });

  it('finds nothing missing when every piece exists', () => {
    expect(findMissingPieces(wardrobe, 'Formal', 'Hot')).toEqual([]);
  });

  it('finds everything missing for an occasion with no clothes', () => {
    expect(findMissingPieces(wardrobe, 'Sport', 'Hot')).toEqual(['Top', 'Bottom', 'Shoes']);
  });
});

describe('storeSearchQuery', () => {
  it('builds a Google Maps search from the category and occasion', () => {
    expect(storeSearchQuery('Shoes', 'Formal')).toBe('formal shoes store');
    expect(storeSearchQuery('Outerwear', 'Casual')).toBe('casual jackets and coats store');
    expect(storeSearchQuery('Top', 'HomeWear')).toBe('loungewear tops store');
  });
});

describe('distanceKm and formatDistance', () => {
  it('measures about 1.1 km for 0.01 degrees of latitude', () => {
    const km = distanceKm({ latitude: 30.0, longitude: 31.0 }, { latitude: 30.01, longitude: 31.0 });
    expect(km).toBeCloseTo(1.112, 2);
  });

  it('shows metres under 1 km and km above', () => {
    expect(formatDistance(0.347)).toBe('350 m');
    expect(formatDistance(2.44)).toBe('2.4 km');
  });
});