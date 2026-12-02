import { useEffect, useState } from 'react';
import { requestCalendarAccess } from '@/services/calendar';
import { confirmWithBiometrics, getBiometricLabel } from '@/services/biometrics';
import { disableBiometricLogin, enableBiometricLogin, getBiometricUserId, getCurrentUser } from '@/features/auth/repository';
import { syncErrorMessage } from '@/features/planner/calendarEvent';
import { connectGoogle, disconnectGoogle, getSettings, saveSettings } from './repository';
import { SettingsErrors, validateSettings } from './validation';

export function useProfileSettingsViewModel() {
  const [chosenStyles, setChosenStyles] = useState<string[]>([]);
  const [repeatWindowText, setRepeatWindowText] = useState('7');
  const [calendarOn, setCalendarOn] = useState(false);
  const [googleEmail, setGoogleEmail] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState<string | null>(null); // null = phone has none
  const [biometricOn, setBiometricOn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [s, user, label, enabledId] = await Promise.all([
          getSettings(),
          getCurrentUser(),
          getBiometricLabel().catch(() => null),
          getBiometricUserId().catch(() => null),
        ]);
        setChosenStyles(s.stylePreferences);
        setRepeatWindowText(String(s.repeatWindowDays));
        setCalendarOn(s.googleConnected);
        setGoogleEmail(s.googleEmail ?? null);
        setUserId(user?.id ?? null);
        setBiometricLabel(label);
        setBiometricOn(!!user && enabledId === user.id);
      } catch {
        setFormError('Could not load your settings');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function toggleStyle(style: string) {
    setSavedMessage(null);
    setChosenStyles((list) => (list.includes(style) ? list.filter((s) => s !== style) : [...list, style]));
  }

  // Turning it on asks the phone for calendar access first,
  // unless plans go to Google Calendar (that uses the Google sign-in instead).
  async function toggleCalendar(on: boolean) {
    setSavedMessage(null);
    setFormError(null);
    if (!on || googleEmail) {
      setCalendarOn(on);
      return;
    }
    try {
      const granted = await requestCalendarAccess();
      setCalendarOn(granted);
      if (!granted) setFormError('Calendar access was denied. Allow it in the phone Settings app.');
    } catch {
      setFormError('Could not ask for calendar access');
    }
  }

  // Google sign-in. Saved straight away, like signing in anywhere else.
  async function connectGoogleAccount() {
    setSavedMessage(null);
    setFormError(null);
    setConnecting(true);
    try {
      const email = await connectGoogle();
      setGoogleEmail(email);
      setCalendarOn(true);
      setSavedMessage(`Connected to Google Calendar as ${email}`);
    } catch (e) {
      // Closing the Google sheet is not an error worth showing.
      if (!(typeof e === 'object' && e !== null && 'kind' in e && e.kind === 'cancelled')) {
        setFormError(syncErrorMessage(e));
      }
    } finally {
      setConnecting(false);
    }
  }

  async function disconnectGoogleAccount() {
    setSavedMessage(null);
    setFormError(null);
    try {
      await disconnectGoogle();
      setGoogleEmail(null);
      setSavedMessage('Google account disconnected. New plans go to the phone calendar.');
    } catch {
      setFormError('Could not disconnect your Google account. Try again.');
    }
  }

  // Turning Face ID on checks the face or finger first, so we know it works.
  async function toggleBiometric(on: boolean) {
    setSavedMessage(null);
    setFormError(null);
    if (!userId || !biometricLabel) return;
    try {
      if (!on) {
        await disableBiometricLogin();
        setBiometricOn(false);
        return;
      }
      const result = await confirmWithBiometrics(`Turn on ${biometricLabel} for StyleMe`);
      if (!result.ok) {
        if (result.message) setFormError(result.message);
        return;
      }
      await enableBiometricLogin(userId);
      setBiometricOn(true);
      setSavedMessage(`${biometricLabel} login is on`);
    } catch {
      setFormError(`Could not change ${biometricLabel} login. Try again.`);
    }
  }

  function changeRepeatWindow(text: string) {
    setSavedMessage(null);
    setRepeatWindowText(text);
  }

  // Returns the errors it found, so the screen can focus the first wrong field.
  async function save(): Promise<SettingsErrors> {
    const found = validateSettings(repeatWindowText, chosenStyles);
    setErrors(found);
    setFormError(null);
    setSavedMessage(null);
    if (Object.keys(found).length > 0) return found;
    setSaving(true);
    try {
      await saveSettings({
        stylePreferences: chosenStyles,
        repeatWindowDays: Number(repeatWindowText),
        googleConnected: calendarOn,
      });
      setSavedMessage('Settings saved');
    } catch {
      setFormError('Could not save your settings. Try again.');
    } finally {
      setSaving(false);
    }
    return found;
  }

  return {
    chosenStyles, toggleStyle, repeatWindowText, changeRepeatWindow,
    calendarOn, toggleCalendar, googleEmail, connecting, connectGoogleAccount, disconnectGoogleAccount,
    biometricLabel, biometricOn, toggleBiometric,
    errors, formError, savedMessage, loading, saving, save,
  };
}
