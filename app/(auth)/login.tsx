import { Phone } from 'lucide-react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Input, Screen, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import { phoneError as validatePhone } from '@/lib/validators';
import { useTheme } from '@/theme';

import { useAuthStore } from '@/features/auth/store';
import { isNeedsVerification } from '@/features/auth/types';

export default function LoginScreen() {
  const t = useTheme();
  const login = useAuthStore((s) => s.login);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const phoneErr = touched ? validatePhone(phone) : undefined;

  const onSubmit = async () => {
    setTouched(true);
    setFormError(null);

    if (validatePhone(phone) || !password) {
      if (!password) setFormError('رمز عبور را وارد کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ phone, password });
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
      <View style={{ gap: t.spacing.xs }}>
        <Text variant="display">خوش آمدید</Text>
        <Text variant="body" tone="secondary">
          برای ورود به پنل مدیریت مرکز، شماره موبایل و رمز عبور خود را وارد کنید.
        </Text>
      </View>

      <View style={{ gap: t.spacing.sm, marginTop: t.spacing.lg }}>
        <Input
          label="شماره موبایل"
          placeholder="۰۹۱۲۳۴۵۶۷۸۹"
          keyboardType="phone-pad"
          maxLength={11}
          normalizeDigits
          autoComplete="tel"
          value={phone}
          onChangeText={setPhone}
          error={phoneErr}
          icon={<Phone size={18} color={t.colors.textMuted} />}
        />
        <Input
          label="رمز عبور"
          placeholder="رمز عبور خود را وارد کنید"
          secureTextEntry
          autoComplete="password"
          value={password}
          onChangeText={setPassword}
        />

        {formError ? (
          <Text variant="caption" tone="danger">
            {formError}
          </Text>
        ) : null}

        <Button
          label="ورود"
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
          حساب کاربری ندارید؟
        </Text>
        <Text
          variant="captionMedium"
          tone="primary"
          onPress={() => router.push('/(auth)/register')}
        >
          ثبت‌نام کنید
        </Text>
      </View>
    </Screen>
  );
}