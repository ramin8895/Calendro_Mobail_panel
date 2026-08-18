import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';
import { formatPhone, toPersianDigits } from '@/lib/format';
import { OTP_CODE_LENGTH } from '@/lib/constants';
import { ApiError } from '@/lib/errors';
import { useTheme } from '@/theme';

import { AuthBackButton } from '@/features/auth//components/AuthBackButton';
import { OtpInputField } from '@/features/auth//components/OtpInputField';
import { useAuthStore } from '@/features/auth//store';

export default function VerifyOtpScreen() {
  const t = useTheme();
  const params = useLocalSearchParams<{ phone?: string }>();

  const storePhone = useAuthStore((s) => s.pendingPhone);
  const resendAfter = useAuthStore((s) => s.resendAfter);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const resendOtp = useAuthStore((s) => s.resendOtp);

  const phone = params.phone ?? storePhone ?? '';

  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(resendAfter);

  // Re-sync the countdown whenever a fresh resendAfter arrives from the server.
  useEffect(() => {
    setSecondsLeft(resendAfter);
  }, [resendAfter]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const submit = async (fullCode: string) => {
    setError(null);
    setSubmitting(true);
    try {
      await verifyOtp(fullCode);
      router.replace('/');
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSubmitting(false);
    }
  };

  const onChangeCode = (value: string) => {
    setCode(value);
    if (value.length === OTP_CODE_LENGTH) {
      void submit(value);
    }
  };

  const onResend = async () => {
    setError(null);
    setResending(true);
    try {
      await resendOtp();
      setCode('');
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setResending(false);
    }
  };

  if (!phone) {
    // Reached directly with no phone in context — nothing to verify.
    return (
      <Screen>
        <Text variant="body" center>
          شماره‌ای برای تأیید یافت نشد.
        </Text>
        <Button label="بازگشت به ورود" onPress={() => router.replace('/(auth)/login')} />
      </Screen>
    );
  }

  return (
    <Screen scroll keyboardAvoiding>
      <View style={{ flexDirection: 'row', marginBottom: t.spacing.sm }}>
        <AuthBackButton />
      </View>

      <View style={{ gap: t.spacing.xs }}>
        <Text variant="display">تأیید شماره موبایل</Text>
        <Text variant="body" tone="secondary">
          کد {toPersianDigits(OTP_CODE_LENGTH)} رقمی ارسال‌شده به {formatPhone(phone)} را وارد کنید.
        </Text>
      </View>

      <View style={{ marginTop: t.spacing.xl, gap: t.spacing.md }}>
        <OtpInputField
          length={OTP_CODE_LENGTH}
          value={code}
          onChange={onChangeCode}
          error={Boolean(error)}
          autoFocus
        />

        {error ? (
          <Text variant="caption" tone="danger" center>
            {error}
          </Text>
        ) : null}

        {submitting ? (
          <Text variant="caption" tone="muted" center>
            در حال بررسی کد...
          </Text>
        ) : null}

        <View style={{ alignItems: 'center', marginTop: t.spacing.sm }}>
          {secondsLeft > 0 ? (
            <Text variant="caption" tone="muted">
              ارسال دوباره کد تا {toPersianDigits(secondsLeft)} ثانیه دیگر
            </Text>
          ) : (
            <Button
              label="ارسال دوباره کد"
              variant="ghost"
              size="sm"
              fullWidth={false}
              loading={resending}
              onPress={onResend}
            />
          )}
        </View>
      </View>
    </Screen>
  );
}