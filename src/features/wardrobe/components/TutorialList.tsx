import { ActivityIndicator, Image, Linking, Pressable, Text, View } from 'react-native';
import { colors } from '@/components/theme';
import { ClothingItem } from '@/models/ClothingItem';
import { videoUrl } from '@/services/youtube';
import ChipPicker from './ChipPicker';
import { TutorialKind } from '../tutorials';
import { useTutorialsViewModel } from '../useTutorialsViewModel';

const KIND_LABELS: Record<TutorialKind, string> = { style: 'Styling', makeup: 'Makeup' };

// "Tutorials" section on Item Details: YouTube videos on how to style this item,
// or a makeup look that goes with it. Tapping a video opens it in YouTube.
export default function TutorialList({ item }: { item: ClothingItem }) {
  const vm = useTutorialsViewModel(item);
  const labels = Object.values(KIND_LABELS);

  return (
    <View className="mt-6 mb-4">
      <Text className="text-body font-semibold text-text mb-2">Tutorials</Text>
      <ChipPicker
        options={labels}
        value={KIND_LABELS[vm.kind]}
        onChange={(label) => vm.setKind(label === KIND_LABELS.makeup ? 'makeup' : 'style')}
      />

      {vm.status === 'loading' && <ActivityIndicator color={colors.primary} className="my-4" />}

      {vm.status === 'empty' && (
        <Text className="text-muted my-2">No tutorials found for this item.</Text>
      )}

      {vm.status === 'error' && (
        <View className="my-2">
          <Text className="text-error mb-2">{vm.error}</Text>
          <Pressable onPress={vm.retry} accessibilityRole="button" className="self-start active:opacity-70">
            <Text className="text-primary">Try again</Text>
          </Pressable>
        </View>
      )}

      {vm.status === 'ready' &&
        vm.videos.map((video) => (
          <Pressable
            key={video.id}
            onPress={() => Linking.openURL(videoUrl(video.id))}
            accessibilityRole="link"
            accessibilityLabel={`Watch ${video.title}`}
            className="flex-row mb-3 active:opacity-70"
          >
            <Image source={{ uri: video.thumbnail }} className="w-32 h-[72px] rounded-lg bg-[#e5e5e5]" />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-text" numberOfLines={2}>{video.title}</Text>
              <Text className="text-[13px] text-muted mt-1">{video.channel}</Text>
            </View>
          </Pressable>
        ))}
    </View>
  );
}
