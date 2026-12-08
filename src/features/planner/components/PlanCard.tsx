import { Pressable, Text, View } from 'react-native';
import type { PlannedOutfit } from '@/models/PlannedOutfit';
import { formatDay } from '../dates';

type Props = {
  plan: PlannedOutfit;
  outfitName: string;
  isToday: boolean;
  canWear: boolean;
  calendarOn: boolean;
  syncing: boolean; // this plan is being added to the calendar right now
  onAddToCalendar: () => void;
  onWoreIt: () => void;
  onDelete: () => void;
};

// One planned day: the outfit, its note, and the actions for it.
export default function PlanCard({
  plan, outfitName, isToday, canWear, calendarOn, syncing, onAddToCalendar, onWoreIt, onDelete,
}: Props) {
  return (
    <View className="p-3 mb-3 rounded-xl border border-border bg-background">
      <Text className="text-[13px] text-muted">{isToday ? 'Today' : formatDay(plan.date)}</Text>
      <Text className="text-body font-semibold text-text">{outfitName}</Text>
      {plan.note ? <Text className="text-[13px] text-text mt-1">{plan.note}</Text> : null}
      {plan.calendarEventId ? <Text className="text-[13px] text-sage mt-1">✓ In your calendar</Text> : null}

      <View className="flex-row flex-wrap mt-2">
        {calendarOn && !plan.calendarEventId ? (
          <Pressable
            onPress={onAddToCalendar}
            disabled={syncing}
            accessibilityRole="button"
            className={`py-1.5 px-3 mr-2 mb-1 rounded-2xl border border-primary active:opacity-70 ${syncing ? 'opacity-50' : ''}`}
          >
            <Text className="text-primary text-sm">{syncing ? 'Adding…' : 'Add to calendar'}</Text>
          </Pressable>
        ) : null}
        {canWear ? (
          <Pressable onPress={onWoreIt} accessibilityRole="button" className="py-1.5 px-3 mr-2 mb-1 rounded-2xl bg-primary active:opacity-70">
            <Text className="text-white text-sm">Wore it</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onDelete} accessibilityRole="button" className="py-1.5 px-3 mb-1 rounded-2xl border border-error active:opacity-70">
          <Text className="text-error text-sm">Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}
