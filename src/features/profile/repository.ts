import { readJson, writeJson } from '@/services/fileStorage';
import { signInWithGoogle, signOutOfGoogle } from '@/services/googleAuth';
import type { UserSettings } from '@/models/UserSettings';

export async function getSettings(): Promise<UserSettings> {
  return readJson<UserSettings>('settings');
}

// Saves only the fields given and keeps the rest (e.g. the connected Google account).
export async function saveSettings(changes: Partial<UserSettings>): Promise<UserSettings> {
  const settings = { ...(await getSettings()), ...changes };
  await writeJson('settings', settings);
  return settings;
}

// Google sign-in for Calendar sync. Saves the account's email and turns calendar sync on.
export async function connectGoogle(): Promise<string> {
  const email = await signInWithGoogle();
  await saveSettings({ googleEmail: email, googleConnected: true });
  return email;
}

// Back to the phone's own calendar. Plans already in Google Calendar keep their events.
export async function disconnectGoogle(): Promise<void> {
  await signOutOfGoogle();
  await saveSettings({ googleEmail: null });
}
