import { describe, expect, it } from '@jest/globals';
import { parseStores, placesErrorKind, staticMapUrl } from '../../../services/places';

describe('parseStores', () => {
  it('keeps stores with a name and position, and fills in a Maps link', () => {
    const stores = parseStores({
      places: [
        { id: 'a', displayName: { text: 'Shoe Box' }, formattedAddress: '1 Main St', location: { latitude: 30, longitude: 31 }, rating: 4.5, userRatingCount: 120, currentOpeningHours: { openNow: true }, googleMapsUri: 'https://maps.google.com/?cid=1' },
        { id: 'b', displayName: { text: 'No position' } },
        { id: 'c', displayName: { text: 'No link' }, location: { latitude: 30.1, longitude: 31.1 } },
      ],
    });
    expect(stores.map((s) => s.id)).toEqual(['a', 'c']);
    expect(stores[0]).toMatchObject({ name: 'Shoe Box', rating: 4.5, openNow: true, mapsUrl: 'https://maps.google.com/?cid=1' });
    expect(stores[1].mapsUrl).toContain('query_place_id=c');
  });

  it('returns an empty list when Google finds nothing', () => {
    expect(parseStores({})).toEqual([]);
  });
});

describe('placesErrorKind', () => {
  it('maps Google errors to messages the user understands', () => {
    expect(placesErrorKind(403, { error: { status: 'PERMISSION_DENIED', message: 'Places API (New) has not been used in project 123' } })).toBe('notEnabled');
    expect(placesErrorKind(400, { error: { status: 'INVALID_ARGUMENT', message: 'API key not valid. Please pass a valid API key.' } })).toBe('badKey');
    expect(placesErrorKind(429, { error: { status: 'RESOURCE_EXHAUSTED' } })).toBe('quota');
    expect(placesErrorKind(500, {})).toBe('unknown');
  });
});

describe('staticMapUrl', () => {
  it('puts the user and numbered store pins on the map', () => {
    const url = staticMapUrl({ latitude: 30, longitude: 31 }, [
      { id: 'a', name: 'A', address: '', location: { latitude: 30.01, longitude: 31.02 }, mapsUrl: '' },
    ], 'KEY');
    expect(url.startsWith('https://maps.googleapis.com/maps/api/staticmap?')).toBe(true);
    expect(decodeURIComponent(url)).toContain('color:blue|size:small|30.00000,31.00000');
    expect(decodeURIComponent(url)).toContain('color:orange|label:1|30.01000,31.02000');
    expect(url).toContain('key=KEY');
  });
});