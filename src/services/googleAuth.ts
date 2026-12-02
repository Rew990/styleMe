// Google sign-in, so StyleMe can call the Google Calendar API for the user (OAuth 2.0).
// Library: @react-native-google-signin/google-signin (the one the Expo docs recommend).
// Its native code is not in Expo Go, so it is only loaded when it's needed. In Expo Go
// the app still opens and these functions throw GoogleAuthError('expoGo') instead.
import { isRunningInExpoGo } from 'expo';
import type * as GoogleSignInLib from '@react-native-google-signin/google-signin';
 
// Lets StyleMe add and delete events, but not read the rest of the calendar's settings.
export const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
 
export type GoogleAuthErrorKind =
  | 'expoGo' // running in Expo Go: needs the development build
  | 'missingConfig' // client IDs not in .env
  | 'cancelled' // the user closed the Google sheet
  | 'noCalendarAccess' // signed in but unticked the calendar permission
  | 'playServices' // Android: Google Play services missing or too old
  | 'signedOut' // no Google account connected any more
  | 'unknown';
 
export class GoogleAuthError extends Error {
  constructor(public kind: GoogleAuthErrorKind, message?: string) {
    super(message ?? kind);
  }
}
 
let lib: typeof GoogleSignInLib | null = null;
 
// Loads and configures the library once. Throws before touching native code in Expo Go.
function load(): typeof GoogleSignInLib {
  if (isRunningInExpoGo()) throw new GoogleAuthError('expoGo');
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (!webClientId) throw new GoogleAuthError('missingConfig');
  if (!lib) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    lib = require('@react-native-google-signin/google-signin') as typeof GoogleSignInLib;
    lib.GoogleSignin.configure({ webClientId, iosClientId, scopes: [CALENDAR_SCOPE] });
  }
  return lib;
}
 
// Turns the library's errors into our own kinds.
function toAuthError(e: unknown): GoogleAuthError {
  if (e instanceof GoogleAuthError) return e;
  if (lib && lib.isErrorWithCode(e)) {
    if (e.code === lib.statusCodes.SIGN_IN_CANCELLED) return new GoogleAuthError('cancelled');
    if (e.code === lib.statusCodes.PLAY_SERVICES_NOT_AVAILABLE) return new GoogleAuthError('playServices');
    if (e.code === lib.statusCodes.SIGN_IN_REQUIRED) return new GoogleAuthError('signedOut');
  }
  return new GoogleAuthError('unknown', e instanceof Error ? e.message : String(e));
}
 
// Opens the Google account sheet. Returns the email of the account the user picked.
export async function signInWithGoogle(): Promise<string> {
  const { GoogleSignin, isSuccessResponse } = load();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true }); // always true on iOS
    const result = await GoogleSignin.signIn();
    if (!isSuccessResponse(result)) throw new GoogleAuthError('cancelled');
    // Google lets the user untick the calendar box on the consent screen, so ask again if needed.
    if (!result.data.scopes.includes(CALENDAR_SCOPE)) {
      const again = await GoogleSignin.addScopes({ scopes: [CALENDAR_SCOPE] });
      if (!again || !isSuccessResponse(again) || !again.data.scopes.includes(CALENDAR_SCOPE)) {
        throw new GoogleAuthError('noCalendarAccess');
      }
    }
    return result.data.user.email;
  } catch (e) {
    throw toAuthError(e);
  }
}
 
// A valid access token for the Calendar API. Signs back in silently after the app restarts.
export async function getAccessToken(): Promise<string> {
  const { GoogleSignin } = load();
  try {
    if (!GoogleSignin.hasPreviousSignIn()) throw new GoogleAuthError('signedOut');
    if (!GoogleSignin.getCurrentUser()) {
      const silent = await GoogleSignin.signInSilently();
      if (silent.type !== 'success') throw new GoogleAuthError('signedOut');
    }
    const { accessToken } = await GoogleSignin.getTokens();
    return accessToken;
  } catch (e) {
    throw toAuthError(e);
  }
}
 
// Called after Google answers 401: forget the old token and get a fresh one.
export async function refreshAccessToken(oldToken: string): Promise<string> {
  const { GoogleSignin } = load();
  await GoogleSignin.clearCachedAccessToken(oldToken).catch(() => undefined);
  return getAccessToken();
}
 
// Disconnects the Google account from StyleMe on this phone.
export async function signOutOfGoogle(): Promise<void> {
  try {
    await load().GoogleSignin.signOut();
  } catch {
    // Already signed out, or running in Expo Go: nothing to undo.
  }
}
 