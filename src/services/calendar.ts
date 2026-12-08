import * as Calendar from 'expo-calendar/legacy';
import { Platform } from 'react-native';
import type { PhoneEvent } from '@/features/planner/calendarEvent';

// Expo Calendar: the phone's own calendar app. Works in Expo Go, no sign-in or API key.
// SDK 58 keeps these functions in 'expo-calendar/legacy'; plain 'expo-calendar' is the new class API.

// Ask once for calendar access. Returns true if the user allowed it.
export async function requestCalendarAccess(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  return status === 'granted';
}

// The calendar new events go into: the phone's default one.
async function getCalendarId(): Promise<string> {
  if (Platform.OS === 'ios') {
    return (await Calendar.getDefaultCalendarAsync()).id;
  }
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const writable =
    calendars.find((c) => c.allowsModifications && c.isPrimary) ??
    calendars.find((c) => c.allowsModifications);
  if (!writable) throw new Error('No calendar on this phone can be edited.');
  return writable.id;
}

// Add the event to the phone's calendar. Returns the event id.
export async function addOutfitEvent(event: PhoneEvent): Promise<string> {
  if (!(await requestCalendarAccess())) {
    throw new Error('Calendar access was denied. Allow it in the phone Settings app.');
  }
  return Calendar.createEventAsync(await getCalendarId(), event);
}

// Remove an event this app added, e.g. when the plan is deleted.
// An event the user already deleted in the Calendar app counts as removed.
export async function removeOutfitEvent(eventId: string): Promise<void> {
  try {
    await Calendar.deleteEventAsync(eventId);
  } catch (e) {
    const event = await Calendar.getEventAsync(eventId).catch(() => null);
    if (event) throw e;
  }
}
