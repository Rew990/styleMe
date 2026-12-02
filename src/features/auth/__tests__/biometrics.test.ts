import { describe, expect, it } from '@jest/globals';
import { biometricLabel, shouldOfferBiometrics, unlockErrorMessage } from '../biometrics';

describe('biometricLabel', () => {
  it('names the sensor the way each phone does', () => {
    expect(biometricLabel(['face'], 'ios')).toBe('Face ID');
    expect(biometricLabel(['fingerprint'], 'ios')).toBe('Touch ID');
    expect(biometricLabel(['fingerprint', 'face'], 'android')).toBe('Face unlock');
    expect(biometricLabel(['fingerprint'], 'android')).toBe('Fingerprint');
  });

  it('returns null when the phone has no sensor set up', () => {
    expect(biometricLabel([], 'android')).toBeNull();
  });
});

describe('unlockErrorMessage', () => {
  it('shows nothing when the user cancels on purpose', () => {
    expect(unlockErrorMessage('user_cancel')).toBeNull();
    expect(unlockErrorMessage('user_fallback')).toBeNull();
  });

  it('explains a lockout and unknown errors', () => {
    expect(unlockErrorMessage('lockout')).toBe('Too many tries. Log in with your password.');
    expect(unlockErrorMessage('something_new')).toBe('Could not unlock. Log in with your password.');
  });
});

describe('shouldOfferBiometrics (after a password login)', () => {
  it('offers once when the phone supports it', () => {
    expect(shouldOfferBiometrics('Face ID', null, 'user-1', false)).toBe(true);
  });

  it('does not offer again, when already on for this user, or without a sensor', () => {
    expect(shouldOfferBiometrics('Face ID', null, 'user-1', true)).toBe(false);
    expect(shouldOfferBiometrics('Face ID', 'user-1', 'user-1', false)).toBe(false);
    expect(shouldOfferBiometrics(null, null, 'user-1', false)).toBe(false);
  });
});