import { ActivityIndicator, FlatList, Image as MapImage, Pressable, StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/AppButton';
import { colors, fontSizes } from '@/components/theme';
import { useNearbyStoresViewModel } from '../useNearbyStoresViewModel';

type Props = { category: string; occasion: string };

// "Shop the missing piece": a Google map and a list of nearby stores. Tap one to open Google Maps.
export default function NearbyStoresScreen({ category, occasion }: Props) {
  const vm = useNearbyStoresViewModel(category, occasion);

  if (vm.status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text style={styles.muted}>Finding stores near you…</Text>
      </View>
    );
  }

  if (vm.status === 'error' || vm.status === 'empty') {
    return (
      <View style={styles.center}>
        <Text style={vm.status === 'error' ? styles.error : styles.muted}>
          {vm.status === 'error' ? vm.error : `No stores found for "${vm.query}" within 5 km.`}
        </Text>
        <View style={styles.retry}>
          <AppButton title="Try again" onPress={vm.retry} />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={vm.stores}
      keyExtractor={(s) => s.id}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>Stores for {category.toLowerCase()} near you</Text>
          <Text style={styles.muted}>Searched Google Maps for "{vm.query}"</Text>
          {vm.mapUrl ? (
            <MapImage source={{ uri: vm.mapUrl }} style={styles.map} accessibilityLabel="Map of the stores" />
          ) : null}
          {vm.error ? <Text style={styles.error}>{vm.error}</Text> : null}
        </View>
      }
      renderItem={({ item, index }) => (
        <Pressable style={styles.row} onPress={() => vm.openStore(item)} accessibilityRole="link">
          <Text style={styles.pin}>{index + 1}</Text>
          <View style={styles.rowText}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.muted} numberOfLines={1}>{item.address}</Text>
            <Text style={styles.meta}>
              {item.distance}
              {item.rating ? ` · ★ ${item.rating.toFixed(1)}${item.ratingCount ? ` (${item.ratingCount})` : ''}` : ''}
              {item.openNow === true ? ' · Open now' : item.openNow === false ? ' · Closed now' : ''}
            </Text>
          </View>
          <Text style={styles.open}>Open ›</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.background },
  title: { fontSize: fontSizes.title, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted, marginTop: 4, textAlign: 'left' },
  error: { color: colors.error, textAlign: 'center' },
  retry: { marginTop: 16, alignSelf: 'stretch' },
  map: { width: '100%', aspectRatio: 2, borderRadius: 12, marginVertical: 12, backgroundColor: '#eee' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.border },
  pin: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, color: '#fff', textAlign: 'center', lineHeight: 26, fontWeight: '700', marginRight: 10, overflow: 'hidden' },
  rowText: { flex: 1 },
  name: { fontSize: fontSizes.body, fontWeight: '600', color: colors.text },
  meta: { color: colors.text, marginTop: 2, fontSize: fontSizes.small },
  open: { color: colors.primary, fontWeight: '600', marginLeft: 8 },
});