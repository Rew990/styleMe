import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import OutfitCard from '@/features/outfits/components/OutfitCard';
import ShareButton from '@/features/outfits/components/ShareButton';
import { useWeatherPickViewModel } from '../useWeatherPickViewModel';

type Props = { onSeeMore: () => void };

// "Dressed for the weather": today's temperature where the user is, and an outfit that fits it.
export default function WeatherPickCard({ onSeeMore }: Props) {
  const vm = useWeatherPickViewModel();

  return (
    <View className="mb-5">
      <Text className="text-body font-semibold text-text mb-2">Dressed for the weather</Text>

      {vm.status === 'idle' && (
        <Pressable onPress={vm.load} accessibilityRole="button" className="p-4 rounded-xl border border-dashed border-primary items-center active:opacity-70">
          <Text className="text-body text-text">📍 Get an outfit for today's weather</Text>
          <Text className="text-[13px] text-muted mt-1">Uses your location once to check the temperature</Text>
        </Pressable>
      )}

      {vm.status === 'loading' && (
        <View className="p-4 rounded-xl border border-border items-center">
          <ActivityIndicator />
          <Text className="text-[13px] text-muted mt-2">Checking the weather near you…</Text>
        </View>
      )}

      {vm.status === 'error' && (
        <Pressable onPress={vm.load} accessibilityRole="button" className="p-4 rounded-xl border border-border active:opacity-70">
          <Text className="text-error">{vm.error}</Text>
          <Text className="text-primary text-sm mt-2">Try again</Text>
        </Pressable>
      )}

      {vm.status === 'empty' && (
        <Pressable onPress={onSeeMore} accessibilityRole="button" className="p-4 rounded-xl border border-border active:opacity-70">
          <Text className="text-sage mb-1">{vm.note}</Text>
          <Text className="text-text">No {vm.occasion.toLowerCase()} outfit fits {vm.weather?.toLowerCase()} weather yet.</Text>
          <Text className="text-primary text-sm mt-2">See what's missing in Outfits ›</Text>
        </Pressable>
      )}

      {vm.status === 'ready' && vm.pick && (
        <View>
          <Text className="text-sage mb-2">{vm.note}</Text>
          <OutfitCard title={`Try this ${vm.occasion.toLowerCase()} look`} items={vm.pick.items}>
            <ShareButton onPress={vm.share} />
            <Pressable onPress={onSeeMore} accessibilityRole="button" className="py-2 px-3 rounded-2xl bg-primary active:opacity-70">
              <Text className="text-white text-sm">More ideas</Text>
            </Pressable>
          </OutfitCard>
          {!!vm.error && <Text className="text-error">{vm.error}</Text>}
        </View>
      )}
    </View>
  );
}