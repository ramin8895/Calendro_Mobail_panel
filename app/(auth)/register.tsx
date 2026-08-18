import { Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import {
  confirmPasswordError,
  fullNameError,
  passwordError,
  phoneError,
} from '@/lib/validators';
import { useTheme } from '@/theme';

import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { useAuthStore } from '@/features/auth/store';
import { isNeedsVerification } from '@/features/auth/types';

export default function RegisterScreen() {
  const t = useTheme();
  const register = useAuthStore((s) => s.register);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const errors = touched
    ? {
        fullName: fullNameError(fullName),
        phone: phoneError(phone),
        password: passwordError(password),
        confirm: confirmPasswordError(password, confirm),
      }
    : {};

  const onSubmit = async () => {
    setTouched(true);
    setFormError(null);

    if (
      fullNameError(fullName) ||
      phoneError(phone) ||
      passwordError(password) ||
      confirmPasswordError(password, confirm)
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({ fullName: fullName.trim(), phone, password });
      if (isNeedsVerification(res)) {
        router.push({
          pathname: '/(auth)/verify-otp',
          params: { phone: res.phone },
        });
      } else {
        router.replace('/');
      }
    } catch (e) {
      setFormError((e as ApiError).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll keyboardAvoiding>
      <View style={{ flexDirection: 'row', marginBottom: t.spacing.sm }}>
        <AuthBackButton />
      </View>

      <View style={{ gap: t.spacing.xs }}>
        <Text variant="display">ساخت حساب کاربری</Text>
        <Text variant="body" tone="secondary">
          برای ثبت‌نام به‌عنوان صاحب مرکز، اطلاعات زیر را تکمیل کنید.
        </Text>
      </View>

      <View style={{ gap: t.spacing.sm, marginTop: t.spacing.lg }}>
        <Input
          label="نام و نام‌خانوادگی"
          placeholder="مثلاً سارا احمدی"
          autoComplete="name"
          value={fullName}
          onChangeText={setFullName}
          error={errors.fullName}
          icon={<User size={18} color={t.colors.textMuted} />}
        />
        <Input
          label="شماره موبایل"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          keyboardType="phone-pad"
          maxLength={11}
          normalizeDigits
          autoComplete="tel"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          icon={<Phone size={18} color={t.colors.textMuted} />}
        />
        <Input
          label="رمز عبور"
          placeholder="حداقل ۸ کاراکتر"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />
        <Input
          label="تکرار رمز عبور"
          placeholder="رمز عبور را دوباره وارد کنید"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          error={errors.confirm}
        />

        {formError ? (
          <Text variant="caption" tone="danger">
            {formError}
          </Text>
        ) : null}

        <Button
          label="ثبت‌نام"
          onPress={onSubmit}
          loading={submitting}
          style={{ marginTop: t.spacing.xs }}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          gap: t.spacing.xxs,
          marginTop: t.spacing.lg,
        }}
      >
        <Text variant="caption" tone="muted">
          قبلاً ثبت‌نام کرده‌اید؟
        </Text>
        <Text variant="captionMedium" tone="primary" onPress={() => router.back()}>
          وارد شوید
        </Text>
      </View>
    </Screen>
  );
}