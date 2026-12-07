// Small values that must stay private (the id of the account Face ID unlocks).
// expo-secure-store keeps them in the iOS Keychain / Android Keystore, not in a JSON file.
import * as SecureStore from 'expo-secure-store';

export async function getSecure(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key);
}

export async function setSecure(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value);
}

export async function deleteSecure(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}