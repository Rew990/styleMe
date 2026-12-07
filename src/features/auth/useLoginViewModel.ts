import { useEffect, useState } from 'react';
import {
  enableBiometricLogin, getBiometricUserId, logIn, logInWithBiometrics, markBiometricOffered, wasBiometricOffered,
} from './repository';
import { AuthErrors, validateLogin } from './validation';
import { shouldOfferBiometrics } from './biometrics';
import { confirmWithBiometrics, getBiometricLabel } from '../../services/biometrics';
import { User } from '../../models/User';

// After a password login: the user to finish logging in and the name of the sensor, e.g. 'Face ID'.
export type BiometricOffer = { user: User; label: string };

export function useLoginViewModel(onLoggedIn: (user: User) => void) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [unlockLabel, setUnlockLabel] = useState<string | null>(null); // shows "Unlock with Face ID"
  const [offer, setOffer] = useState<BiometricOffer | null>(null);

  // Show the Face ID button only if it's set up on this phone and turned on for an account.
  useEffect(() => {
    Promise.all([getBiometricLabel(), getBiometricUserId()])
      .then(([label, userId]) => setUnlockLabel(label && userId ? label : null))
      .catch(() => setUnlockLabel(null));
  }, []);

  async function submit() {
    const found = validateLogin(email, password);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) return;
    setLoading(true);
    try {
      const user = await logIn(email, password);
      // Offer Face ID once per phone. If checking fails, just log in.
      const [label, enabledId, offered] = await Promise.all([
        getBiometricLabel(), getBiometricUserId(), wasBiometricOffered(),
      ]).catch(() => [null, null, true] as const);
      if (label && shouldOfferBiometrics(label, enabledId, user.id, offered)) {
        await markBiometricOffered().catch(() => undefined);
        setOffer({ user, label });
        return;
      }
      onLoggedIn(user);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  // "Turn on": check the face or finger once, then remember this account.
  async function acceptOffer() {
    if (!offer) return;
    try {
      const result = await confirmWithBiometrics(`Turn on ${offer.label} for StyleMe`);
      if (result.ok) await enableBiometricLogin(offer.user.id);
    } catch {
      // Not fatal: they can turn it on later in Profile.
    } finally {
      setOffer(null);
      onLoggedIn(offer.user);
    }
  }

  function declineOffer() {
    if (!offer) return;
    setOffer(null);
    onLoggedIn(offer.user);
  }

  // "Unlock with Face ID" on the login screen.
  async function unlock() {
    setFormError(null);
    setLoading(true);
    try {
      const result = await confirmWithBiometrics('Unlock StyleMe');
      if (!result.ok) {
        if (result.message) setFormError(result.message);
        return;
      }
      onLoggedIn(await logInWithBiometrics());
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Could not unlock. Log in with your password.');
    } finally {
      setLoading(false);
    }
  }

  return {
    email, setEmail, password, setPassword, errors, formError, loading, submit,
    unlockLabel, unlock, offer, acceptOffer, declineOffer,
  };
}