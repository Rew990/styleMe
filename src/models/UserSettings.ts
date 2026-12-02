// googleEmail: the Google account plans are synced to. null or missing = the phone's own calendar.
export type UserSettings = {
  stylePreferences: string[];
  repeatWindowDays: number;
  googleConnected: boolean;
  googleEmail?: string | null;
};
