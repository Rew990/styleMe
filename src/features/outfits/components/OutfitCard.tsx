import { ReactNode } from 'react';
import { Image as Photo, StyleSheet, Text, View } from 'react-native';
import { colors, fontSizes } from '@/components/theme';
import type { ClothingItem } from '@/models/ClothingItem';
import { colorHex } from '@/features/wardrobe/options';

type Props = { title: string; items: ClothingItem[]; children?: ReactNode };

// One outfit: a strip of the clothes' photos, a color dot and name per piece, and any buttons passed in.
export default function OutfitCard({ title, items, children }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {items.length > 0 ? (
        <View style={styles.strip}>
          {items.map((item) =>
            item.imageUri ? (
              <Photo key={item.id} source={{ uri: item.imageUri }} style={styles.thumb} accessibilityLabel={item.name} />
            ) : (
              // No photo yet: the item's colour with its first letter, like the wardrobe grid.
              <View key={item.id} style={[styles.thumb, styles.placeholder, { backgroundColor: colorHex(item.color) }]}>
                <Text style={styles.letter}>{item.name.charAt(0).toUpperCase()}</Text>
              </View>
            )
          )}
        </View>
      ) : null}
      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={[styles.dot, { backgroundColor: colorHex(item.color) }]} />
          <Text style={styles.itemText}>{item.name} · {item.category}</Text>
        </View>
      ))}
      {items.length === 0 ? <Text style={styles.missing}>The clothes in this outfit were deleted</Text> : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e5e5', padding: 12, marginBottom: 12 },
  title: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text, marginBottom: 8 },
  strip: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  thumb: { flex: 1, maxWidth: 90, aspectRatio: 1, borderRadius: 10, backgroundColor: '#eee' },
  placeholder: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#ddd' },
  letter: { fontSize: 24, fontWeight: '700', color: '#fff', textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 3 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: '#ccc', marginRight: 8 },
  itemText: { color: colors.text },
  missing: { color: '#777', fontStyle: 'italic' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 8 },
});