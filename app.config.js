// Karim's native settings, added on top of app.json.
module.exports = ({ config }) => ({
  ...config,
  ios: { ...config.ios, bundleIdentifier: 'com.styleme.app' },
  android: { ...config.android, package: 'com.styleme.app' },
  plugins: [
    ...(config.plugins ?? []),
    // Sets NSFaceIDUsageDescription. Without it the iPhone falls back to the passcode.
    ['expo-local-authentication', { faceIDPermission: 'StyleMe uses Face ID so you can unlock the app without typing your password.' }],
    'expo-secure-store',
    // The reversed iOS client ID, e.g. com.googleusercontent.apps.1234-abcd
    ['@react-native-google-signin/google-signin', { iosUrlScheme: process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME || 'com.googleusercontent.apps.not-set' }],
  ],
});
