// Pure helpers for Google Calendar sync. No network or device code, so Jest can test them.
import type { GoogleEvent } from '../../services/googleCalendar';
import { toISODate } from './dates';

// 'YYYY-MM-DD' of the day after. Google treats an all-day event's end date as exclusive.
export function nextDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toISODate(new Date(y, m - 1, d + 1));
}

// The event added for a plan: all day, on the plan's date, with the plan's note.
export function buildAllDayEvent(date: string, outfitName: string, note: string): GoogleEvent {
  const trimmed = note.trim();
  return {
    summary: `Wear: ${outfitName}`,
    description: trimmed ? `${trimmed}\n\nPlanned in StyleMe` : 'Planned in StyleMe',
    start: { date },
    end: { date: nextDay(date) },
    reminders: { useDefault: true },
  };
}

// One message per failure kind from services/googleAuth.ts and services/googleCalendar.ts.
const MESSAGES: Record<string, string> = {
  expoGo: 'Google Calendar needs the development build of StyleMe. It does not work in Expo Go.',
  missingConfig: 'Google sign-in is not set up yet. Add the Google client IDs to .env.',
  cancelled: 'Google sign-in was cancelled.',
  noCalendarAccess: 'StyleMe needs permission to add events. Connect again and tick the calendar box.',
  playServices: 'Update Google Play services on this phone, then try again.',
  signedOut: 'Your Google account is disconnected. Connect it again in Profile.',
  auth: 'Your Google sign-in has expired. Connect your Google account again in Profile.',
  noAccess: 'StyleMe is not allowed to change this Google Calendar. Connect again in Profile.',
  notEnabled: 'The Google Calendar API is not turned on in the Google Cloud project.',
  quota: 'Google Calendar is busy right now. Try again in a minute.',
  network: 'No internet connection. Try again when you are online.',
};

// The friendly text for any calendar error. Phone calendar errors already have their own message.
export function syncErrorMessage(e: unknown): string {
  const kind = typeof e === 'object' && e !== null && 'kind' in e ? String((e as { kind: unknown }).kind) : '';
  if (MESSAGES[kind]) return MESSAGES[kind];
  if (!kind && e instanceof Error && e.message) return e.message;
  return 'Could not reach Google Calendar. Try again.';
}