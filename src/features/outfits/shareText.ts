// The message sent when an outfit is shared. Pure function, so it is unit tested.
import type { ClothingItem } from '@/models/ClothingItem';

export function outfitShareText(name: string, items: ClothingItem[], weatherLine?: string): string {
  const pieces = items.map((i) => `• ${i.name} (${i.color} ${i.category.toLowerCase()})`);
  return [
    `👗 My outfit: ${name}`,
    ...(weatherLine ? [weatherLine] : []),
    ...(pieces.length ? pieces : ['(no pieces)']),
    '',
    'Planned with StyleMe ✨',
  ].join('\n');
}
