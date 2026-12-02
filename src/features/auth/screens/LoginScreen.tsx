import { useEffect } from 'react';
import { Text, Pressable, StyleSheet, Image, ImageBackground, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, gradients } from '@/components/theme';
import { useLoginViewModel } from '@/features/auth/useLoginViewModel';
import { User } from '@/models/User';
import { BlurView } from 'expo-blur';
import {LinearGradient} from 'expo-linear-gradient';
import GlassField from '@/features/auth/GlassField';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';

type Props = { onLoggedIn: (user: User) => void; onGoToSignUp: () => void };

export default function LoginScreen({ onLoggedIn, onGoToSignUp }: Props) {
  const [fontsLoaded] = useFonts({ PlayfairDisplay_700Bold });
  const vm = useLoginViewModel(onLoggedIn);
  const { offer, acceptOffer, declineOffer } = vm;

  // After the first password login on this phone: offer Face ID / fingerprint for next time.
  useEffect(() => {
    if (!offer) return;
    Alert.alert(
      `Use ${offer.label} next time?`,
      `Unlock StyleMe with ${offer.label} instead of typing your password. You can turn it off in Profile.`,
      [
        { text: 'Not now', style: 'cancel', onPress: declineOffer },
        { text: 'Turn on', onPress: acceptOffer },
      ],
      { cancelable: false }
    );
    // Only when a new offer appears, so the popup never shows twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer]);

  return (
      <ImageBackground source={require('../../../../assets/login-bg.jpg')} style={styles.background}>
        <KeyboardAvoidingView behavior={Platform.OS == 'ios' ? 'padding' : undefined} style={styles.center}>
        <BlurView style={styles.blur} intensity={20}>
          <Image source={require('../../../../assets/logo.png')} style={styles.logo} />
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in to plan Today's Outfit</Text>
          <GlassField
            placeholder="Email"
            icon='mail-outline'
            value={vm.email}
        onChangeText={vm.setEmail}
        error={vm.errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <GlassField
        placeholder="Password"
        isPassword
        value={vm.password}
        onChangeText={vm.setPassword}
        error={vm.errors.password}
      />

      {vm.formError ? <Text style={styles.formError}>{vm.formError}</Text> : null}
      
      <Pressable onPress={vm.submit} disabled={vm.loading} style={({pressed}) => [styles.buttonWrap, (pressed || vm.loading ) && {opacity: 0.8}]}>
<LinearGradient
              colors={gradients.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.button}
            >      
          <Text style={styles.buttonText}>{vm.loading ? 'Logging in…' : 'Log in'}</Text>
      </LinearGradient>
      </Pressable>
      
      
      {!!vm.unlockLabel && (
        <Pressable
          onPress={vm.unlock}
          disabled={vm.loading}
          accessibilityRole="button"
          accessibilityLabel={`Unlock with ${vm.unlockLabel}`}
          style={({ pressed }) => [styles.unlock, pressed && { opacity: 0.7 }]}
        >
          <Ionicons
            name={vm.unlockLabel === 'Face ID' || vm.unlockLabel === 'Face unlock' ? 'scan-outline' : 'finger-print-outline'}
            size={22}
            color="#FFFFFF"
          />
          <Text style={styles.unlockText}>Unlock with {vm.unlockLabel}</Text>
        </Pressable>
      )}

      <Pressable onPress={onGoToSignUp} style={styles.link}>
        <Text style={styles.linkText}>No account? Sign up</Text>
      </Pressable>
    </BlurView>
    </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
background: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', padding: 24 },
  card: {padding: 24,borderRadius: 24,borderWidth: 1,borderColor: 'rgba(255,255,255,0.7)',backgroundColor: 'rgba(255,255,255,0.08)',overflow: 'hidden',},
  title: { fontSize: 28, fontFamily: 'PlayfairDisplay_700Bold', color: '#FFFFFF', textAlign: 'center' },
  formError: { color: '#FFB4AB', textAlign: 'center', marginBottom: 12 },
  link: { marginTop: 10, alignItems: 'center' },
  linkText: { color: colors.primaryDark, fontSize: 16 },
  linkBold: { color: colors.primary, fontWeight: '700' },
  logo: { width: 700, height: 190, alignSelf: 'center', marginBottom: 5, resizeMode: 'contain' },
  subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 4, marginBottom: 24 },
  buttonWrap: { marginTop: 8, borderRadius: 14, overflow: 'hidden' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  button: { height: 54, alignItems: 'center', justifyContent: 'center' },
  blur: { padding: 24, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden',},
  unlock: { marginTop: 12, height: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  unlockText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});