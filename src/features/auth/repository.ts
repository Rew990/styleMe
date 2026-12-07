import * as Crypto from 'expo-crypto';
import { readJson, writeJson } from '../../services/fileStorage';
import { deleteSecure, getSecure, setSecure } from '../../services/secureStore';
import { Session, User } from '../../models/User';

// SecureStore keys for Face ID / fingerprint login (stored in the Keychain / Keystore).
const BIOMETRIC_USER_KEY = 'styleme.biometricUserId'; // the account Face ID unlocks
const BIOMETRIC_OFFERED_KEY = 'styleme.biometricOffered'; // "Use Face ID next time?" was asked

function hashPassword(email: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${email}:${password}`);
}

export async function signUp(name: string, email: string, password: string): Promise<User> {
  const users = await readJson<User[]>('users');
  const cleanEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists');
  }
  const user: User = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await hashPassword(cleanEmail, password),
    createdAt: new Date().toISOString(),
  };
  await writeJson('users', [...users, user]);
  await writeJson<Session>('session', { userId: user.id });
  return user;
}

export async function logIn(email: string, password: string): Promise<User> {
  const users = await readJson<User[]>('users');
  const cleanEmail = email.trim().toLowerCase();
  const hash = await hashPassword(cleanEmail, password);
  const user = users.find((u) => u.email === cleanEmail && u.passwordHash === hash);
  if (!user) throw new Error('Wrong email or password');
  await writeJson<Session>('session', { userId: user.id });
  return user;
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await readJson<Session>('session');
  if (!session?.userId) return null;
  const users = await readJson<User[]>('users');
  return users.find((u) => u.id === session.userId) ?? null;
}

export async function logOut(): Promise<void> {
  await writeJson<Session>('session', { userId: null });
}

// ---- Face ID / fingerprint login ----
// The password is never stored. Only the user id goes in SecureStore, and the view model
// shows the Face ID prompt (services/biometrics.ts) before calling logInWithBiometrics.

export async function getBiometricUserId(): Promise<string | null> {
  return getSecure(BIOMETRIC_USER_KEY);
}

export async function enableBiometricLogin(userId: string): Promise<void> {
  await setSecure(BIOMETRIC_USER_KEY, userId);
}

export async function disableBiometricLogin(): Promise<void> {
  await deleteSecure(BIOMETRIC_USER_KEY);
}

export async function wasBiometricOffered(): Promise<boolean> {
  return (await getSecure(BIOMETRIC_OFFERED_KEY)) === 'yes';
}

export async function markBiometricOffered(): Promise<void> {
  await setSecure(BIOMETRIC_OFFERED_KEY, 'yes');
}

// Call only after Face ID succeeded. Logs in as the saved account.
export async function logInWithBiometrics(): Promise<User> {
  const userId = await getBiometricUserId();
  if (!userId) throw new Error('Log in with your password first');
  const users = await readJson<User[]>('users');
  const user = users.find((u) => u.id === userId);
  if (!user) {
    await disableBiometricLogin();
    throw new Error('This account is no longer on this phone. Log in with your password.');
  }
  await writeJson<Session>('session', { userId: user.id });
  return user;
}