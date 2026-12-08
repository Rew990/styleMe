import { readJson, writeJson } from '@/services/fileStorage';
import type { UserSettings } from '@/models/UserSettings';

export async function getSettings(): Promise<UserSettings> {
  return readJson<UserSettings>('settings');
}

// Saves only the fields given and keeps the rest.
export async function saveSettings(changes: Partial<UserSettings>): Promise<UserSettings> {
  const settings = { ...(await getSettings()), ...changes };
  await writeJson('settings', settings);
  return settings;
}
