// Device feature: Face ID / Touch ID on iPhone, fingerprint or face unlock on Android.
// expo-local-authentication. Face ID needs the development build on iPhone: in Expo Go
// the iPhone asks for the phone's passcode instead. Android fingerprint works in Expo Go.
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import { BiometricKind, biometricLabel, unlockErrorMessage } from '@/features/auth/biometrics';

function kindOf(type: LocalAuthentication.AuthenticationType): BiometricKind {
  if (type === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) return 'face';
  if (type === LocalAuthentication.AuthenticationType.FINGERPRINT) return 'fingerprint';
  return 'iris';
}

// 'Face ID', 'Fingerprint' and so on, or null if the phone has none set up.
export async function getBiometricLabel(): Promise<string | null> {
  const [hasHardware, enrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  if (!hasHardware || !enrolled) return null;
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  return biometricLabel(types.map(kindOf), Platform.OS);
}

export type BiometricResult = { ok: true } | { ok: false; message: string | null };

// Shows the system prompt. message is null when the user just cancelled (show nothing).
export async function confirmWithBiometrics(prompt: string): Promise<BiometricResult> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: prompt,
    cancelLabel: 'Use password',
  });
  if (result.success) return { ok: true };
  return { ok: false, message: unlockErrorMessage(result.error) };
}