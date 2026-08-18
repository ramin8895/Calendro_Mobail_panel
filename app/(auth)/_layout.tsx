import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/features/auth/store';

/**
 * Guards the (auth) group: a logged-in user who somehow lands on /login or
 * /register (deep link, back button) gets bounced to the authenticated home
 * instead of seeing the form again.
 */
export default function AuthLayout() {
  const status = useAuthStore((s) => s.status);

  if (status === 'authenticated') {
    return <Redirect href="/" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="verify-otp" />
    </Stack>
  );
}