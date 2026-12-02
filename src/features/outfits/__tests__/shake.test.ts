import { describe, expect, it } from '@jest/globals';
import { isShake, motionStrength, rotate, SHAKE_COOLDOWN_MS } from '../shake';

describe('motionStrength', () => {
  it('is about 1 g when the phone lies still', () => {
    expect(motionStrength({ x: 0, y: 0, z: -1 })).toBeCloseTo(1);
  });
});

describe('isShake', () => {
  const hard = { x: 1.5, y: 1.2, z: -0.8 }; // about 2.08 g
  it('spots a hard shake', () => {
    expect(isShake(hard, 5000, 0)).toBe(true);
  });

  it('ignores a phone lying still or moved gently', () => {
    expect(isShake({ x: 0, y: 0, z: -1 }, 5000, 0)).toBe(false);
    expect(isShake({ x: 0.6, y: 0.4, z: -1.1 }, 5000, 0)).toBe(false);
  });

  it('counts one shake only once during the cooldown', () => {
    expect(isShake(hard, 5000 + SHAKE_COOLDOWN_MS - 1, 5000)).toBe(false);
    expect(isShake(hard, 5000 + SHAKE_COOLDOWN_MS + 1, 5000)).toBe(true);
  });
});

describe('rotate', () => {
  it('moves the first outfit to the end', () => {
    expect(rotate(['a', 'b', 'c'])).toEqual(['b', 'c', 'a']);
  });

  it('leaves 0 or 1 outfits as they are', () => {
    expect(rotate([])).toEqual([]);
    expect(rotate(['a'])).toEqual(['a']);
  });
});