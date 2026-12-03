// Inter-app communication: the phone's share sheet (WhatsApp, Instagram, Messages...).
import { Share } from 'react-native';

// Opens the share sheet. Returns false if it could not open. Cancelling is not an error.
export async function shareText(message: string): Promise<boolean> {
  try {
    await Share.share({ message });
    return true;
  } catch {
    return false;
  }
}