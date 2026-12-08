// Pure helpers for adding plans to the phone's calendar with Expo Calendar.
// No device code here, so Jest can test them.

export type PhoneEvent = {
  title: string;
  notes: string;
  allDay: true;
  startDate: Date;
  endDate: Date;
};

// The event added for a plan: all day on the plan's date, with the plan's note.
// An all-day event ends at midnight at the start of the next day.
export function buildPhoneEvent(date: string, outfitName: string, note: string): PhoneEvent {
  const [y, m, d] = date.split('-').map(Number);
  const trimmed = note.trim();
  return {
    title: `Wear: ${outfitName}`,
    notes: trimmed ? `${trimmed}\n\nPlanned in StyleMe` : 'Planned in StyleMe',
    allDay: true,
    startDate: new Date(y, m - 1, d),
    endDate: new Date(y, m - 1, d + 1),
  };
}

// The friendly text for a calendar error. services/calendar.ts already writes clear messages.
export function syncErrorMessage(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  return 'Could not add the plan to your calendar. Try again.';
}
