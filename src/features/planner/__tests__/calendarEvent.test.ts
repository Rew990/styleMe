import { describe, expect, it } from '@jest/globals';
import { buildAllDayEvent, nextDay, syncErrorMessage } from '../calendarEvent';
import { CalendarError, calendarErrorKind } from '../../../services/googleCalendar';

describe('buildAllDayEvent (Google Calendar event body)', () => {
  it('makes an all-day event that ends the next day, as Google expects', () => {
    expect(buildAllDayEvent('2026-12-05', 'Office look', 'Team meeting')).toEqual({
      summary: 'Wear: Office look',
      description: 'Team meeting\n\nPlanned in StyleMe',
      start: { date: '2026-12-05' },
      end: { date: '2026-12-06' },
      reminders: { useDefault: true },
    });
  });

  it('leaves out an empty note', () => {
    expect(buildAllDayEvent('2026-12-05', 'Office look', '   ').description).toBe('Planned in StyleMe');
  });

  it('rolls over months and years', () => {
    expect(nextDay('2026-11-30')).toBe('2026-12-01');
    expect(nextDay('2026-12-31')).toBe('2027-01-01');
    expect(nextDay('2028-02-28')).toBe('2028-02-29');
  });
});

describe('calendarErrorKind (Google Calendar API errors)', () => {
  it('maps an expired token (401) to auth, so the app refreshes it once', () => {
    expect(calendarErrorKind(401, {})).toBe('auth');
  });

  it('tells a disabled API apart from a missing permission', () => {
    expect(calendarErrorKind(403, { error: { errors: [{ reason: 'accessNotConfigured' }] } })).toBe('notEnabled');
    expect(calendarErrorKind(403, { error: { errors: [{ reason: 'insufficientPermissions' }] } })).toBe('noAccess');
  });

  it('maps rate limits to quota, and a deleted event to notFound', () => {
    expect(calendarErrorKind(403, { error: { errors: [{ reason: 'rateLimitExceeded' }] } })).toBe('quota');
    expect(calendarErrorKind(429, {})).toBe('quota');
    expect(calendarErrorKind(410, {})).toBe('notFound');
  });

  it('turns each kind into a message for the user', () => {
    expect(syncErrorMessage(new CalendarError('network'))).toBe('No internet connection. Try again when you are online.');
    expect(syncErrorMessage({ kind: 'expoGo' })).toMatch(/development build/);
    expect(syncErrorMessage(new Error('Calendar access was denied.'))).toBe('Calendar access was denied.');
  });
});