import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Card, Input, Screen, Text } from '@/components/ui';
import { changePassword } from '@/features/auth/api';
import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { MIN_PASSWORD_LENGTH } from '@/features/auth/types';
import { ApiError } from '@/lib/errors';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

export default function ChangePasswordScreen() {
  const t = useTheme();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = {
    currentPassword: !currentPassword ? 'رمز فعلی را وارد کنید.' : undefined,
    // The server enforces @MinLength(6) — match it exactly so the app never
    // rejects a password the backend would accept, or vice versa.
    newPassword:
      newPassword.length < MIN_PASSWORD_LENGTH
        ? `رمز جدید باید حداقل ${toPersianDigits(MIN_PASSWORD_LENGTH)} کاراکتر باشد.`
        : newPassword === currentPassword
          ? 'رمز جدید باید با رمز فعلی متفاوت باشد.'
          : undefined,
    confirm:
      confirm !== newPassword ? 'رمز جدید و تکرار آن یکسان نیستند.' : undefined,
  };

  const show = (key: keyof typeof errors) => (touched ? errors[key] : undefined);

  const save = async () => {
    setTouched(true);
    setError(null);
    if (errors.currentPassword || errors.newPassword || errors.confirm) return;

    setSaving(true);
    try {
      await changePassword({ currentPassword, newPassword });
      Alert.alert('انجام شد', 'رمز عبور شما تغییر کرد.', [
        { text: 'باشه', onPress: () => router.back() },
      ]);
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      scroll
      keyboardAvoiding
      footer={<Button label="تغییر رمز عبور" onPress={save} loading={saving} />}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
        <AuthBackButton />
        <Text variant="title">تغییر رمز عبور</Text>
      </View>

      <View style={{ gap: t.spacing.sm }}>
        <Input
          label="رمز عبور فعلی"
          placeholder="رمز فعلی خود را وارد کنید"
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
          error={show('currentPassword')}
        />

        <Input
          label="رمز عبور جدید"
          placeholder={`حداقل ${toPersianDigits(MIN_PASSWORD_LENGTH)} کاراکتر`}
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          error={show('newPassword')}
        />

        <Input
          label="تکرار رمز جدید"
          placeholder="رمز جدید را دوباره وارد کنید"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          error={show('confirm')}
        />
      </View>

      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}

      <Card>
        <Text variant="tiny" tone="muted">
          پس از تغییر رمز، همچنان با همین دستگاه وارد می‌مانید. اگر رمز فعلی خود
          را فراموش کرده‌اید، با پشتیبانی تماس بگیرید.
        </Text>
      </Card>
    </Screen>
  );
}