import { router } from 'expo-router';
import { Mail, User } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Input, Screen, Text } from '@/components/ui';
import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { useAuthStore } from '@/features/auth/store';
import { ApiError } from '@/lib/errors';
import { formatPhone } from '@/lib/format';
import { useTheme } from '@/theme';

export default function EditAccountScreen() {
  const t = useTheme();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [touched, setTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mirrors UpdateProfileDto: @MinLength(2) on fullName, @IsEmail on email.
  const errors = {
    fullName:
      fullName.trim().length > 0 && fullName.trim().length < 2
        ? 'نام باید حداقل ۲ کاراکتر باشد.'
        : !fullName.trim()
          ? 'نام را وارد کنید.'
          : undefined,
    email:
      email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? 'ایمیل معتبر نیست.'
        : undefined,
  };

  const show = (key: keyof typeof errors) => (touched ? errors[key] : undefined);

  const save = async () => {
    setTouched(true);
    setError(null);
    if (errors.fullName || errors.email) return;

    setSaving(true);
    try {
      await updateProfile({ fullName, email });
      router.back();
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
      footer={<Button label="ذخیره تغییرات" onPress={save} loading={saving} />}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
        <AuthBackButton />
        <Text variant="title">ویرایش حساب</Text>
      </View>

      <View style={{ gap: t.spacing.sm }}>
        <Input
          label="نام و نام‌خانوادگی"
          placeholder="مثلاً سارا احمدی"
          value={fullName}
          onChangeText={setFullName}
          error={show('fullName')}
          icon={<User size={18} color={t.colors.textMuted} />}
        />

        <Input
          label="ایمیل (اختیاری)"
          placeholder="name@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          error={show('email')}
          icon={<Mail size={18} color={t.colors.textMuted} />}
        />
      </View>

      <Card>
        <Text variant="captionMedium" tone="secondary">
          شماره موبایل
        </Text>
        <Text variant="body" style={{ marginTop: 4 }}>
          {user ? formatPhone(user.phone) : '—'}
        </Text>
        <Text variant="tiny" tone="muted" style={{ marginTop: t.spacing.xs }}>
          شماره موبایل قابل تغییر نیست؛ برای تغییر آن با پشتیبانی تماس بگیرید.
        </Text>
      </Card>

      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}