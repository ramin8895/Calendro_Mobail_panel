import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/features/auth/store';
import { useCenterStore } from '@/features/center/store';

/**
 * Onboarding is only reachable by a logged-in owner with zero centers.
 * Once a center exists the form can't be reopened by a back swipe.
 */
export default function OnboardingLayout() {
  const authStatus = useAuthStore((s) => s.status);
  const centerStatus = useCenterStore((s) => s.status);
  const centers = useCenterStore((s) => s.centers);

  if (authStatus === 'unauthenticated') {
    return <Redirect href="/(auth)/login" />;
  }

  if (centerStatus === 'ready' && centers.length > 0) {
    return <Redirect href="/" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="create-center" />
    </Stack>
  );
}