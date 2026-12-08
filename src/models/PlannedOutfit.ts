// calendarEventId: the phone calendar event made for this plan, or null.
export type PlannedOutfit = {
  id: string;
  outfitId: string;
  date: string;
  calendarEventId: string | null;
  note: string;
};
