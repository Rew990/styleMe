import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/AppButton';
import { colors, fontSizes } from '@/components/theme';
import ChipPicker from '@/features/wardrobe/components/ChipPicker';
import { OCCASIONS } from '@/features/wardrobe/options';
import OutfitCard from '../components/OutfitCard';
import ShareButton from '../components/ShareButton';
import { WEATHERS } from '../options';
import { useSuggestionsViewModel } from '../useSuggestionsViewModel';

type Props = { onShopPiece: (category: string, occasion: string) => void };

// Screen 1: pick an occasion and the weather, get matching outfits.
export default function SuggestionsScreen({ onShopPiece }: Props) {
  const vm = useSuggestionsViewModel();

  // The controls scroll together with the results.
  const header = (
    <View>
      <Text style={styles.label}>Occasion</Text>
      <ChipPicker options={OCCASIONS} value={vm.occasion} onChange={vm.setOccasion} />
      <Text style={styles.label}>Weather</Text>
      <ChipPicker options={WEATHERS} value={vm.weather} onChange={vm.setWeather} />
      <View style={styles.weatherRow}>
        <AppButton
          title={vm.locating ? 'Checking the weather…' : '📍 Use the weather where I am'}
          onPress={vm.detectWeather}
          disabled={vm.locating}
        />
      </View>
      {vm.weatherNote ? <Text style={styles.note}>{vm.weatherNote}</Text> : null}
      {vm.weatherError ? <Text style={styles.error}>{vm.weatherError}</Text> : null}
      <View style={styles.findRow}>
        <AppButton title={vm.loading ? 'Finding…' : 'Find outfits'} onPress={vm.findOutfits} disabled={vm.loading} />
      </View>
      {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
            {vm.suggestions.length > 1 ? <Text style={styles.hint}>📳 Shake your phone for the next outfit</Text> : null}
    </View>
  );

  // Shown when no outfit matches because a whole category is missing.
  const missingBox =
    vm.missing.length > 0 ? (
      <View style={styles.missingBox}>
        <Text style={styles.missingTitle}>
          You have no {vm.missing.join(', ').toLowerCase()} for {vm.occasion.toLowerCase()} · {vm.weather.toLowerCase()} weather.
        </Text>
        {vm.missing.map((category) => (
          <View key={category} style={styles.shopButton}>
            <AppButton title={`🛍 Shop ${category.toLowerCase()} nearby`} onPress={() => onShopPiece(category, vm.occasion)} />
          </View>
        ))}
      </View>
    ) : null;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={vm.suggestions}
      keyExtractor={(s) => s.id}
      ListHeaderComponent={header}
      renderItem={({ item, index }) => (
        <OutfitCard title={`Option ${index + 1}`} items={item.items}>
                    <ShareButton onPress={() => vm.share(item)} />
          <AppButton
            title={vm.savedIds.includes(item.id) ? 'Saved ✓' : 'Save outfit'}
            onPress={() => vm.save(item)}
            disabled={vm.savedIds.includes(item.id)}
          />
        </OutfitCard>
      )}
      ListEmptyComponent={
        vm.loading ? (
          <ActivityIndicator style={styles.spinner} />
        ) : (
          <View>
            <Text style={styles.empty}>
              {vm.searched
                ? 'No outfits match. Try another occasion or weather, or add more clothes.'
                : 'Pick an occasion and the weather, then tap Find outfits.'}
            </Text>
            {vm.searched ? missingBox : null}
          </View>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  label: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text, marginTop: 8, marginBottom: 6 },
  weatherRow: { marginBottom: 6 },
  findRow: { marginTop: 8 },
  note: { color: colors.sage, marginBottom: 6 },
  error: { color: colors.error, marginTop: 4, marginBottom: 6 },
    hint: { textAlign: 'center', color: colors.muted, marginTop: 10, marginBottom: 4 },
  spinner: { marginTop: 32 },
  empty: { textAlign: 'center', marginTop: 32, color: '#777' },
  missingBox: { marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  missingTitle: { color: colors.text, marginBottom: 8 },
  shopButton: { marginTop: 6 },
});