// Device feature: motion sensor (expo-sensors) and vibration (expo-haptics).
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { isShake } from '@/features/outfits/shake';

// Calls onShake each time the phone is shaken. Returns a function that stops listening.
// If the phone has no accelerometer, it does nothing (the buttons still work).
export function watchShakes(onShake: () => void): () => void {
  let lastShakeAt = 0;
  let subscription: { remove: () => void } | null = null;
  let stopped = false;

  Accelerometer.isAvailableAsync()
    .then((available) => {
      if (!available || stopped) return;
      Accelerometer.setUpdateInterval(100); // 10 readings a second is enough for a shake
      subscription = Accelerometer.addListener((m) => {
        const now = Date.now();
        if (isShake(m, now, lastShakeAt)) {
          lastShakeAt = now;
          onShake();
        }
      });
    })
    .catch(() => {});

  return () => {
    stopped = true;
    subscription?.remove();
  };
}

// A short vibration. 'tap' for a shuffle, 'success' after saving. Never throws.
export function buzz(kind: 'tap' | 'success' = 'tap'): void {
  const done =
    kind === 'success'
      ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  done.catch(() => {});
}