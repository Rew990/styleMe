import { type ComponentRef, useCallback, useRef } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppButton from '@/components/AppButton';
import TextField from '@/components/TextField';
import ChipPicker from '@/features/wardrobe/components/ChipPicker';
import type { PlannedOutfit } from '@/models/PlannedOutfit';
import PlanCard from '../components/PlanCard';
import { formatDay } from '../dates';
import { usePlannerViewModel } from '../usePlannerViewModel';
 
type Props = { outfitId?: string; onOpenHistory: () => void };
 
// Pick a day and an outfit, save the plan, then add it to Google Calendar (or the phone's) or mark it worn.
export default function PlannerScreen({ outfitId, onOpenHistory }: Props) {
  const vm = usePlannerViewModel(outfitId);
  const { reload } = vm;
  const noteRef = useRef<ComponentRef<typeof TextInput>>(null);
 
  // Reload each time this screen comes back into view, e.g. after building an outfit.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );
 
  // Lab 2: focus the first wrong field. The note is the only text field here.
  async function handleSave() {
    const found = await vm.savePlan();
    if (found.note) noteRef.current?.focus();
  }
 
  function confirmDelete(plan: PlannedOutfit) {
    Alert.alert('Delete plan?', 'This removes the planned outfit.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => vm.removePlan(plan) },
    ]);
  }
 
  // ChipPicker works with names, the plan stores ids.
  const outfitNames = vm.outfits.map((o) => o.name);
  const pickedName = vm.outfits.find((o) => o.id === vm.outfitId)?.name ?? '';
  function pickOutfit(name: string) {
    vm.setOutfitId(vm.outfits.find((o) => o.name === name)?.id ?? null);
  }
 
  if (vm.loading && vm.outfits.length === 0) {
    return <Text className="text-center mt-10 text-muted">Loading...</Text>;
  }
 
  const planCount = vm.plans.length;
 
  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="p-4">
      {!!vm.error && <Text className="text-error mb-3">{vm.error}</Text>}
 
      <Text className="text-body font-semibold text-text mb-1.5">Day</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
        {vm.days.map((day) => {
          const picked = day === vm.date;
          return (
            <Pressable
              key={day}
              onPress={() => vm.setDate(day)}
              accessibilityRole="button"
              accessibilityState={{ selected: picked }}
              className={`py-2 px-3 mr-2 rounded-2xl border border-primary active:opacity-70 ${picked ? 'bg-primary' : ''}`}
            >
              <Text className={picked ? 'text-white text-sm' : 'text-primary text-sm'}>
                {day === vm.today ? 'Today' : formatDay(day)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {vm.errors.date ? <Text className="text-error mb-2">{vm.errors.date}</Text> : null}
 
      <Text className="text-body font-semibold text-text mb-1.5 mt-2">Outfit</Text>
      {vm.outfits.length === 0 ? (
        <Text className="text-muted mb-2">Create an outfit first in the Outfits tab.</Text>
      ) : (
        <ChipPicker options={outfitNames} value={pickedName} onChange={pickOutfit} />
      )}
      {vm.errors.outfit ? <Text className="text-error mb-2">{vm.errors.outfit}</Text> : null}
 
      {vm.repeatWarning ? (
        <View className="p-3 mb-3 rounded-xl bg-amber/10 border border-amber">
          <Text className="text-text">{vm.repeatWarning}</Text>
        </View>
      ) : null}
 
      <TextField
        ref={noteRef}
        label="Note (optional)"
        placeholder="e.g. Dinner with friends"
        value={vm.note}
        onChangeText={vm.setNote}
        maxLength={60}
        error={vm.errors.note}
      />
 
      <AppButton title={vm.saving ? 'Saving...' : 'Save plan'} onPress={handleSave} disabled={vm.saving} />
 
      <Text className="text-body font-semibold text-text mt-6 mb-2">
        {planCount === 0 ? 'Planned outfits' : `${planCount} planned ${planCount === 1 ? 'outfit' : 'outfits'}`}
      </Text>
      {planCount === 0 ? <Text className="text-muted mb-3">No outfits planned yet.</Text> : null}
      {vm.plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          outfitName={vm.outfitName(plan.outfitId)}
          isToday={plan.date === vm.today}
          canWear={plan.date <= vm.today}
          calendarOn={vm.calendarOn}
          useGoogle={vm.useGoogle}
          syncing={vm.syncingId === plan.id}
          onAddToCalendar={() => vm.addToCalendar(plan)}
          onWoreIt={() => vm.woreIt(plan)}
          onDelete={() => confirmDelete(plan)}
        />
      ))}
 
      <Pressable onPress={onOpenHistory} accessibilityRole="button" className="self-center py-3 active:opacity-70">
        <Text className="text-primary text-body">See wear history</Text>
      </Pressable>
    </ScrollView>
  );
}
 