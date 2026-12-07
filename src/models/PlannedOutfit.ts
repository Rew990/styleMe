// calendarSource says which calendar calendarEventId belongs to, so Delete removes it from the right one.
export type PlannedOutfit = {
  id: string;
  outfitId: string;
  date: string;
  calendarEventId: string | null;
  calendarSource?: 'google' | 'phone';
  note: string;
};