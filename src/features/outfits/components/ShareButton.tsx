import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/components/theme';

// A small outlined "Share" button for outfit cards.
export default function ShareButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}>
      <Text style={styles.text}>↗ Share</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: colors.primary, marginRight: 8 },
  text: { color: colors.primary, fontWeight: '600' },
});