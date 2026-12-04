// Device feature: location (expo-location).
// Used for the local weather on Suggestions and for the stores near the user.
import * as Location from 'expo-location';

export type Coords = { latitude: number; longitude: number };

// Why the location could not be read. The view models turn each one into a message.
export type LocationErrorKind = 'denied' | 'servicesOff' | 'unavailable';

export class LocationError extends Error {
  constructor(public kind: LocationErrorKind) {
    super(kind);
  }
}
// True if the user already allowed location. Never shows the permission popup.
export async function hasLocationPermission(): Promise<boolean> {
  try {
    return (await Location.getForegroundPermissionsAsync()).status === 'granted';
  } catch {
    return false;
  }
}

// Asks for "while using the app" permission, then reads the position.
// A position from the last 10 minutes is reused, because a fresh GPS fix can take a while.
export async function getCurrentCoords(): Promise<Coords> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new LocationError('denied');

  if (!(await Location.hasServicesEnabledAsync())) throw new LocationError('servicesOff');

  try {
    const recent = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 });
    const position = recent ?? (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch {
    throw new LocationError('unavailable');
  }
}

export function locationErrorMessage(kind: LocationErrorKind): string {
  switch (kind) {
    case 'denied':
      return "Location access is off. Turn it on for StyleMe in your phone's Settings, or pick the weather yourself.";
    case 'servicesOff':
      return 'Location is turned off on this phone. Turn it on and try again.';
    default:
      return 'Could not find your location. Try again outside or near a window.';
  }
}