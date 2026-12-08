import { describe, expect, it } from '@jest/globals';
import { buildPhoneEvent, syncErrorMessage } from '../calendarEvent';

describe('buildPhoneEvent (Expo Calendar event)', () => {
  it('makes an all-day event on the plan day that ends at the next midnight', () => {
    const event = buildPhoneEvent('2026-12-05', 'Office look', 'Team meeting');
    expect(event.title).toBe('Wear: Office look');
    expect(event.notes).toBe('Team meeting\n\nPlanned in StyleMe');
    expect(event.allDay).toBe(true);
    expect(event.startDate).toEqual(new Date(2026, 11, 5));
    expect(event.endDate).toEqual(new Date(2026, 11, 6));
  });

  it('leaves out an empty note', () => {
    expect(buildPhoneEvent('2026-12-05', 'Office look', '   ').notes).toBe('Planned in StyleMe');
  });

  it('rolls over months and years', () => {
    expect(buildPhoneEvent('2026-01-31', 'A', '').endDate).toEqual(new Date(2026, 1, 1));
    expect(buildPhoneEvent('2026-12-31', 'A', '').endDate).toEqual(new Date(2027, 0, 1));
  });

  it('handles 29 February in a leap year', () => {
    expect(buildPhoneEvent('2028-02-29', 'A', '').endDate).toEqual(new Date(2028, 2, 1));
  });
});

describe('syncErrorMessage', () => {
  it('shows the message from the calendar service', () => {
    expect(syncErrorMessage(new Error('Calendar access was denied. Allow it in the phone Settings app.'))).toBe(
      'Calendar access was denied. Allow it in the phone Settings app.'
    );
  });

  it('falls back to a general message', () => {
    expect(syncErrorMessage('oops')).toBe('Could not add the plan to your calendar. Try again.');
    expect(syncErrorMessage(new Error(''))).toBe('Could not add the plan to your calendar. Try again.');
  });
});
