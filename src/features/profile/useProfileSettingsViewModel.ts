import { useEffect, useState } from 'react';
import { requestCalendarAccess } from '@/services/calendar';
import { confirmWithBiometrics, getBiometricLabel } from '@/services/biometrics';
import { disableBiometricLogin, enableBiometricLogin, getBiometricUserId, getCurrentUser } from '@/features/auth/repository';
import { getSettings, saveSettings } from './repository';
import { SettingsErrors, validateSettings } from './validation';

export function useProfileSettingsViewModel() {
  const [chosenStyles, setChosenStyles] = useState<string[]>([]);
  const [repeatWindowText, setRepeatWindowText] = useState('7');
  const [calendarOn, setCalendarOn] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState<string | null>(null); // null = phone has none
  const [biometricOn, setBiometricOn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then((s) => {
        setChosenStyles(s.stylePreferences);
        setRepeatWindowText(String(s.repeatWindowDays));
        setCalendarOn(s.googleConnected);
      })
      .catch(() => setFormError('Could not load your settings'))
      .finally(() => setLoading(false));

    // Face ID: which sensor the phone has, and whether it's on for the logged-in account.
    Promise.all([getCurrentUser(), getBiometricLabel(), getBiometricUserId()])
      .then(([user, label, enabledId]) => {
        setUserId(user?.id ?? null);
        setBiometricLabel(label);
        setBiometricOn(!!user && enabledId === user.id);
      })
      .catch(() => setBiometricLabel(null)); // no sensor info: just hide the switch
  }, []);

  function toggleStyle(style: string) {
    setSavedMessage(null);
    setChosenStyles((list) => (list.includes(style) ? list.filter((s) => s !== style) : [...list, style]));
  }

  // Turning it on asks the phone for calendar access first.
  async function toggleCalendar(on: boolean) {
    setSavedMessage(null);
    setFormError(null);
    if (!on) {
      setCalendarOn(false);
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
    calendarOn, toggleCalendar, biometricLabel, biometricOn, toggleBiometric, errors, formError, savedMessage, loading, saving, save,
  };
}