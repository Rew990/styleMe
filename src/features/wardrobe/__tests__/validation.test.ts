import { describe, expect, it } from '@jest/globals';
import { validateItem } from '../validation';

describe('validateItem (Add Item form)', () => {
  it('returns no errors for a complete item', () => {
    expect(validateItem('White shirt', 'Top', 'White')).toEqual({});
  });

  it('requires a name', () => {
    expect(validateItem('', 'Top', 'White').name).toBe('Name is required');
  });

  it('treats a name of only spaces as empty', () => {
    expect(validateItem('    ', 'Top', 'White').name).toBe('Name is required');
  });

  it('accepts a name of exactly 40 characters', () => {
    expect(validateItem('a'.repeat(40), 'Top', 'White').name).toBeUndefined();
  });

  it('rejects a name longer than 40 characters', () => {
    expect(validateItem('a'.repeat(41), 'Top', 'White').name).toBe('Name must be 40 characters or less');
  });

  it('ignores spaces around the name when checking the length', () => {
    expect(validateItem(`  ${'a'.repeat(40)}  `, 'Top', 'White').name).toBeUndefined();
  });

  it('requires a category', () => {
    expect(validateItem('Jeans', '', 'Blue').category).toBe('Pick a category');
  });

  it('requires a color', () => {
    expect(validateItem('Jeans', 'Bottom', '').color).toBe('Pick a color');
    expect(validateItem('Jeans', 'Bottom', '   ').color).toBe('Pick a color');
  });

  it('reports every missing field at once', () => {
    expect(validateItem('', '', '')).toEqual({
      name: 'Name is required',
      category: 'Pick a category',
      color: 'Pick a color',
    });
  });
});
