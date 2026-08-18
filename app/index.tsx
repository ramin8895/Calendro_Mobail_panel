import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button, Card, Screen, Text } from '@/components/ui';
import { useAuthStore } from '@/features/auth/store';
import { useCenterStore } from '@/features/center/store';
import { useTheme } from '@/theme';

/**
 * Pure router for the app entry point — renders no real UI of its own.
 *
 *   auth hydrating   → spinner (never redirect before we know the answer)
 *   no token         → login
 *   centers unknown  → fetch, spinner
 *   zero centers     → onboarding
 *   otherwise        → tabs
 */
export default function HomeGate() {
  const t = useTheme();
  const authStatus = useAuthStore((s) => s.status);
  const logout = useAuthStore((s) => s.logout);

  const centerStatus = useCenterStore((s) => s.status);
  const centers = useCenterStore((s) => s.centers);
  const centerError = useCenterStore((s) => s.error);
  const loadCenters = useCenterStore((s) => s.load);
  const resetCenters = useCenterStore((s) => s.reset);

  // Fetch centers once logged in; drop them on logout so the next account
  // never sees the previous owner's data.
  useEffect(() => {
    if (authStatus === 'authenticated' && centerStatus === 'idle') {
      void loadCenters();
    }
    if (authStatus === 'unauthenticated') {
      resetCenters();
    }
  }, [authStatus, centerStatus, loadCenters, resetCenters]);

  const spinner = (label: string) => (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: t.colors.background,
        gap: t.spacing.sm,
      }}
    >
      <ActivityIndicator size="large" color={t.colors.primary} />
      <Text tone="muted">{label}</Text>
    </View>
  );

  if (authStatus === 'idle' || authStatus === 'hydrating') {
    return spinner('در حال بررسی ورود...');
  }

  if (authStatus === 'unauthenticated') {
    return <Redirect href="/(auth)/login" />;
  }

  if (centerStatus === 'idle' || centerStatus === 'loading') {
    return spinner('در حال دریافت اطلاعات مرکز...');
  }

  if (centerStatus === 'error') {
    return (
      <Screen>
        <Card>
          <Text variant="heading">خطا در دریافت اطلاعات</Text>
          <Text variant="caption" tone="danger" style={{ marginTop: t.spacing.xs }}>
            {centerError}
          </Text>
          <Button
            label="تلاش دوباره"
            onPress={() => void loadCenters()}
            style={{ marginTop: t.spacing.sm }}
          />
        </Card>
        <Button label="خروج از حساب" variant="ghost" onPress={() => void logout()} />
      </Screen>
    );
  }

  if (centers.length === 0) {
    return <Redirect href="/(onboarding)/create-center" />;
  }

  return <Redirect href="/(tabs)" />;
}