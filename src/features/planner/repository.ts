 
import { readJson, writeJson } from '@/services/fileStorage';
import { addOutfitEvent, removeOutfitEvent } from '@/services/calendar';
import { CalendarError, deleteEvent, insertEvent } from '@/services/googleCalendar';
import { getAccessToken, refreshAccessToken } from '@/services/googleAuth';
import type { PlannedOutfit } from '@/models/PlannedOutfit';
import type { WearRecord } from '@/models/WearRecord';
import { buildAllDayEvent } from './calendarEvent';
 
// The fields the plan form fills in. The rest are set here.
export type NewPlan = Pick<PlannedOutfit, 'outfitId' | 'date' | 'note'>;
 
// Plans, soonest first.
export async function getPlans(): Promise<PlannedOutfit[]> {
  const plans = await readJson<PlannedOutfit[]>('plans');
  return [...plans].sort((a, b) => a.date.localeCompare(b.date));
}
 
export async function addPlan(fields: NewPlan): Promise<PlannedOutfit> {
  const plans = await readJson<PlannedOutfit[]>('plans');
  const plan: PlannedOutfit = { ...fields, id: `plan-${Date.now()}`, calendarEventId: null };
  await writeJson('plans', [...plans, plan]);
  return plan;
}
 
// Remember the calendar event a plan was added as (or null to forget it), and which calendar it's in.
export async function setCalendarEventId(
  id: string,
  calendarEventId: string | null,
  calendarSource?: PlannedOutfit['calendarSource']
): Promise<void> {
  const plans = await readJson<PlannedOutfit[]>('plans');
  await writeJson('plans', plans.map((p) => (p.id === id ? { ...p, calendarEventId, calendarSource } : p)));
}
 
// Runs a Google Calendar call with an access token. If Google says the token has
// expired (401), gets a fresh one and tries once more.
async function withGoogleToken<T>(call: (token: string) => Promise<T>): Promise<T> {
  const token = await getAccessToken();
  try {
    return await call(token);
  } catch (e) {
    if (!(e instanceof CalendarError) || e.kind !== 'auth') throw e;
    return call(await refreshAccessToken(token));
  }
}
 
// Adds the plan to Google Calendar when a Google account is connected,
// otherwise to the phone's own calendar (expo-calendar). Returns the updated plan.
export async function addPlanToCalendar(
  plan: PlannedOutfit,
  outfitName: string,
  useGoogle: boolean
): Promise<PlannedOutfit> {
  const source: PlannedOutfit['calendarSource'] = useGoogle ? 'google' : 'phone';
  const eventId = useGoogle
    ? await withGoogleToken((token) => insertEvent(token, buildAllDayEvent(plan.date, outfitName, plan.note)))
    : await addOutfitEvent(plan.date, `Wear: ${outfitName}`, plan.note);
  await setCalendarEventId(plan.id, eventId, source);
  return { ...plan, calendarEventId: eventId, calendarSource: source };
}
 
// Removes the plan's event from whichever calendar it was added to.
export async function removePlanFromCalendar(plan: PlannedOutfit): Promise<void> {
  if (!plan.calendarEventId) return;
  const eventId = plan.calendarEventId;
  if (plan.calendarSource === 'google') {
    await withGoogleToken((token) => deleteEvent(token, eventId));
  } else {
    await removeOutfitEvent(eventId);
  }
}
 
export async function deletePlan(id: string): Promise<void> {
  const plans = await readJson<PlannedOutfit[]>('plans');
  await writeJson('plans', plans.filter((p) => p.id !== id));
}
 
// Wear history, newest first.
export async function getHistory(): Promise<WearRecord[]> {
  const history = await readJson<WearRecord[]>('history');
  return [...history].sort((a, b) => b.wornOn.localeCompare(a.wornOn));
}
 
export async function addWearRecord(outfitId: string, wornOn: string): Promise<WearRecord> {
  const history = await readJson<WearRecord[]>('history');
  const record: WearRecord = { id: `wear-${Date.now()}`, outfitId, wornOn };
  await writeJson('history', [...history, record]);
  return record;
}
 
export async function deleteWearRecord(id: string): Promise<void> {
  const history = await readJson<WearRecord[]>('history');
  await writeJson('history', history.filter((r) => r.id !== id));
}
 