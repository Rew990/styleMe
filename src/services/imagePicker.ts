// Device feature: take a photo with the camera or choose one from the gallery.
// Returns the picked photo's temporary uri, or null if the user cancelled.
// The repository copies it into the app's own folder with savePhoto().
import * as ImagePicker from 'expo-image-picker';

export class PhotoPermissionError extends Error {
  constructor(public source: 'camera' | 'gallery') {
    super(source === 'camera' ? 'Camera access is off' : 'Photo access is off');
  }
}

const OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true, // let the user crop to a square, like the wardrobe grid
  aspect: [1, 1],
  quality: 0.7, // smaller files, still sharp on a phone screen
};

export async function takePhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) throw new PhotoPermissionError('camera');
  const result = await ImagePicker.launchCameraAsync(OPTIONS);
  return result.canceled ? null : result.assets[0].uri;
}

export async function pickFromGallery(): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new PhotoPermissionError('gallery');
  const result = await ImagePicker.launchImageLibraryAsync(OPTIONS);
  return result.canceled ? null : result.assets[0].uri;
}
