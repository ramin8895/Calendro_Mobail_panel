import * as SecureStore from 'expo-secure-store';

import { StorageKeys } from './constants';

/**
 * JWTs live in the OS keychain / Android Keystore — never in AsyncStorage,
 * which is plain text and readable on a rooted device.
 *
 * Every function swallows errors: on some Android devices SecureStore can
 * fail (e.g. no lock screen configured), and a storage failure should log
 * the user out gracefully rather than crash the app.
 */

export async function getAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(StorageKeys.accessToken);
  } catch {
    return null;
  }
}

export async function setAccessToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(StorageKeys.accessToken, token);
  } catch {
    /* non-fatal — user stays logged in for this session only */
  }
}

export async function getRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(StorageKeys.refreshToken);
  } catch {
    return null;
  }
}

export async function setRefreshToken(token: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(StorageKeys.refreshToken, token);
  } catch {
    /* non-fatal */
  }
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(StorageKeys.accessToken).catch(() => {}),
    SecureStore.deleteItemAsync(StorageKeys.refreshToken).catch(() => {}),
  ]);
}