// Karim's native settings, added on top of app.json.
module.exports = ({ config }) => ({
  ...config,
  ios: { ...config.ios, bundleIdentifier: 'com.karimsaad.styleme' },
  android: { ...config.android, package: 'com.styleme.app' },
  plugins: [
    ...(config.plugins ?? []),
    // Sets NSFaceIDUsageDescription. Without it the iPhone falls back to the passcode.
    ['expo-local-authentication', { faceIDPermission: 'StyleMe uses Face ID so you can unlock the app without typing your password.' }],
    'expo-secure-store',
  ],
});
