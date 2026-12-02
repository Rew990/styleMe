// Google API: Google Calendar API v3, events.insert and events.delete on the user's main calendar.
// Docs: https://developers.google.com/workspace/calendar/api/v3/reference/events
// The access token comes from services/googleAuth.ts. No API key is needed: the token is the key.

// An all-day event in the shape Google expects. Built by features/planner/calendarEvent.ts.
export type GoogleEvent = {
  summary: string;
  description: string;
  start: { date: string };
  end: { date: string };
  reminders: { useDefault: boolean };
};

// Why a call failed. features/planner/calendarEvent.ts turns each one into a message.
export type CalendarErrorKind = 'auth' | 'noAccess' | 'notEnabled' | 'quota' | 'notFound' | 'network' | 'unknown';

export class CalendarError extends Error {
  constructor(public kind: CalendarErrorKind, message?: string) {
    super(message ?? kind);
  }
}

// The part of Google's error body that the app reads.
export type GoogleErrorBody = { error?: { errors?: { reason?: string }[]; status?: string } };

const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';

// Pure: maps an HTTP status and Google's error reason to one of our kinds.
export function calendarErrorKind(status: number, body: GoogleErrorBody): CalendarErrorKind {
  const reason = body.error?.errors?.[0]?.reason ?? '';
  if (status === 401) return 'auth';
  if (status === 404 || status === 410) return 'notFound';
  if (status === 429 || /rateLimit|quota|dailyLimit/i.test(reason)) return 'quota';
  if (status === 403 && /accessNotConfigured/i.test(reason)) return 'notEnabled';
  if (status === 403) return 'noAccess';
  return 'unknown';
}

async function send(url: string, accessToken: string, init: RequestInit): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
  } catch {
    throw new CalendarError('network');
  }
  return res;
}

async function failWith(res: Response): Promise<never> {
  const body = (await res.json().catch(() => ({}))) as GoogleErrorBody;
  throw new CalendarError(calendarErrorKind(res.status, body), `Google Calendar answered ${res.status}`);
}

// Adds the event and returns its id, which is saved on the plan.
export async function insertEvent(accessToken: string, event: GoogleEvent): Promise<string> {
  const res = await send(EVENTS_URL, accessToken, { method: 'POST', body: JSON.stringify(event) });
  if (!res.ok) return failWith(res);
  const created = (await res.json()) as { id?: string };
  if (!created.id) throw new CalendarError('unknown', 'Google Calendar did not return an event id');
  return created.id;
}

// Deletes an event StyleMe added. If the user already deleted it in Google Calendar, that's fine.
export async function deleteEvent(accessToken: string, eventId: string): Promise<void> {
  const res = await send(`${EVENTS_URL}/${encodeURIComponent(eventId)}`, accessToken, { method: 'DELETE' });
  if (res.ok || res.status === 404 || res.status === 410) return;
  await failWith(res);
}