// Shake detection and shuffling. Pure functions, so they are unit tested.

export type Motion = { x: number; y: number; z: number }; // in g (1 g = gravity)

// How hard the phone is moving. Lying still on a table it is about 1 (just gravity).
export function motionStrength({ x, y, z }: Motion): number {
  return Math.sqrt(x * x + y * y + z * z);
}

export const SHAKE_THRESHOLD = 1.8; // g. A normal hand movement stays under this.
export const SHAKE_COOLDOWN_MS = 1000; // one shake = one shuffle, not five

// True when the reading is a shake and the last shake was long enough ago.
export function isShake(m: Motion, now: number, lastShakeAt: number, threshold = SHAKE_THRESHOLD): boolean {
  return motionStrength(m) > threshold && now - lastShakeAt > SHAKE_COOLDOWN_MS;
}

// Moves the first outfit to the end, so the next one is shown on top.
export function rotate<T>(list: T[]): T[] {
  return list.length < 2 ? list : [...list.slice(1), list[0]];
}