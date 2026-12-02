import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/components/theme';

type Props = {
  uri: string | null;
  onTakePhoto: () => void;
  onChoosePhoto: () => void;
  onRemove: () => void;
  error?: string | null;
};

// The photo box at the top of Add Item: a preview, plus Camera and Gallery buttons.
export default function PhotoPicker({ uri, onTakePhoto, onChoosePhoto, onRemove, error }: Props) {
  return (
    <View className="mb-4">
      {uri ? (
        <Image source={{ uri }} className="w-full aspect-square rounded-xl" />
      ) : (
        <View className="w-full aspect-square rounded-xl bg-[#e5e5e5] items-center justify-center">
          <Ionicons name="shirt-outline" size={56} color="#999" />
          <Text className="text-muted mt-2">No photo yet</Text>
        </View>
      )}
      <View className="flex-row mt-3">
        <PhotoButton icon="camera-outline" label="Camera" onPress={onTakePhoto} />
        <PhotoButton icon="images-outline" label="Gallery" onPress={onChoosePhoto} />
        {uri && <PhotoButton icon="trash-outline" label="Remove" onPress={onRemove} />}
      </View>
      {!!error && <Text className="text-error mt-2">{error}</Text>}
    </View>
  );
}

function PhotoButton({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="flex-row items-center py-2 px-4 mr-2 rounded-2xl border border-primary active:opacity-70"
    >
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text className="text-primary text-body ml-2">{label}</Text>
    </Pressable>
  );
}
