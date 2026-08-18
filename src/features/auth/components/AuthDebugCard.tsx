import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Button, Card, Input, Text } from '@/components/ui';
import { API_URL } from '@/lib/constants';
import { ApiError } from '@/lib/errors';
import { useTheme } from '@/theme';

import { useAuthStore } from '../store';
import { isNeedsVerification } from '../types';

/**
 * TEMPORARY — phase 2 only.
 * Lets you hit the real backend from the device and see exactly what comes
 * back, before any real auth UI exists. Delete in phase 3.
 */
export function AuthDebugCard() {
  const t = useTheme();
  const { status, user, pendingPhone, login, logout, hydrate } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fn();
      setResult(JSON.stringify(res ?? 'ok', null, 2));
    } catch (e) {
      const err = e as ApiError;
      setError(
        `[${err.status}] ${err.message}${err.isNetwork ? ' (شبکه)' : ''}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
        <Text variant="heading">تست اتصال به API</Text>
        <Badge
          label={status}
          tone={status === 'authenticated' ? 'success' : 'neutral'}
          dot
        />
      </View>

      <Text variant="tiny" tone="muted" style={{ marginTop: 4 }}>
        {API_URL}
      </Text>

      <View style={{ gap: t.spacing.sm, marginTop: t.spacing.sm }}>
        <Input
          label="شماره موبایل"
          placeholder="09123456789"
          keyboardType="phone-pad"
          normalizeDigits
          value={phone}
          onChangeText={setPhone}
        />
        <Input
          label="رمز عبور"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Button
          label="ورود"
          loading={busy}
          onPress={() =>
            run(async () => {
              const res = await login({ phone, password });
              return isNeedsVerification(res)
                ? { نیاز_به_تأیید: true, ...res }
                : { ورود_موفق: true, کاربر: res.user };
            })
          }
        />
        <Button
          label="بررسی توکن ذخیره‌شده (hydrate)"
          variant="outline"
          onPress={() => run(hydrate)}
        />
        <Button label="خروج" variant="ghost" onPress={() => run(logout)} />
      </View>

      {user ? (
        <View style={{ marginTop: t.spacing.sm, gap: 2 }}>
          <Text variant="captionMedium">{user.fullName}</Text>
          <Text variant="tiny" tone="muted">
            نقش: {user.role} | مرکز: {user.centerId ?? 'ندارد'}
          </Text>
        </View>
      ) : null}

      {pendingPhone ? (
        <Text variant="tiny" tone="warning" style={{ marginTop: t.spacing.xs }}>
          در انتظار تأیید کد برای {pendingPhone}
        </Text>
      ) : null}

      {error ? (
        <Text variant="caption" tone="danger" style={{ marginTop: t.spacing.sm }}>
          {error}
        </Text>
      ) : null}

      {result ? (
        <Text
          variant="tiny"
          tone="secondary"
          style={{ marginTop: t.spacing.sm, textAlign: 'left' }}
        >
          {result}
        </Text>
      ) : null}
    </Card>
  );
}