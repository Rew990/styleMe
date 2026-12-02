// Pure rules for Face ID / fingerprint login. No device code here, so Jest can test it.
// The device calls are in services/biometrics.ts.

export type BiometricKind = 'face' | 'fingerprint' | 'iris';

// The name to show on the button, e.g. 'Face ID' on iPhone, 'Fingerprint' on Android.
export function biometricLabel(kinds: BiometricKind[], os: string): string | null {
  if (kinds.includes('face')) return os === 'ios' ? 'Face ID' : 'Face unlock';
  if (kinds.includes('fingerprint')) return os === 'ios' ? 'Touch ID' : 'Fingerprint';
  if (kinds.includes('iris')) return 'Iris';
  return null;
}

// The message for a failed prompt. null means the user cancelled on purpose: show nothing.
export function unlockErrorMessage(error: string): string | null {
  switch (error) {
    case 'user_cancel':
    case 'system_cancel':
    case 'app_cancel':
    case 'user_fallback':
      return null;
    case 'lockout':
      return 'Too many tries. Log in with your password.';
    case 'not_enrolled':
      return 'Set up Face ID or a fingerprint in your phone settings first.';
    case 'passcode_not_set':
      return 'Set a screen lock on your phone first.';
    case 'not_available':
      return 'Face ID or fingerprint is not available on this phone.';
    case 'authentication_failed':
      return 'Not recognised. Try again or log in with your password.';
    default:
      return 'Could not unlock. Log in with your password.';
  }
}

// After a password login: offer "Use Face ID next time?" only if the phone supports it,
// it isn't already on for this account, and we haven't asked on this phone before.
export function shouldOfferBiometrics(
  label: string | null,
  enabledUserId: string | null,
  userId: string,
  alreadyOffered: boolean
): boolean {
  return !!label && enabledUserId !== userId && !alreadyOffered;
}