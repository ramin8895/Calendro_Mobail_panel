import { create } from 'zustand';

import { setUnauthorizedHandler } from '@/lib/api';
import {
  clearTokens,
  getAccessToken,
  setAccessToken,
} from '@/lib/secure-storage';

import * as authApi from './api';
import {
  isNeedsVerification,
  type AuthResponse,
  type LoginPayload,
  type RegisterPayload,
  type UpdateProfilePayload,
  type User,
} from './types';

export type AuthStatus = 'idle' | 'hydrating' | 'authenticated' | 'unauthenticated';

type AuthState = {
  status: AuthStatus;
  user: User | null;
  /** Phone awaiting OTP entry — set by login/register, cleared after verify. */
  pendingPhone: string | null;
  /** Seconds until resend is allowed, straight from the backend. */
  resendAfter: number;

  hydrate: () => Promise<void>;
  login: (payload: LoginPayload) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  verifyOtp: (code: string) => Promise<User>;
  resendOtp: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, getState) => ({
  status: 'idle',
  user: null,
  pendingPhone: null,
  resendAfter: 0,

  /**
   * Runs once at app start: reads the stored token and validates it against
   * the backend. A token that exists but is expired must NOT count as logged in.
   */
  hydrate: async () => {
    set({ status: 'hydrating' });

    const token = await getAccessToken();
    if (!token) {
      set({ status: 'unauthenticated', user: null });
      return;
    }

    try {
      const user = await authApi.fetchMe();
      set({ status: 'authenticated', user });
    } catch {
      await clearTokens();
      set({ status: 'unauthenticated', user: null });
    }
  },

  login: async (payload) => {
    const res = await authApi.login(payload);

    if (isNeedsVerification(res)) {
      set({ pendingPhone: res.phone, resendAfter: res.resendAfter });
      return res;
    }

    await setAccessToken(res.accessToken);
    set({ status: 'authenticated', user: res.user, pendingPhone: null });
    return res;
  },

  register: async (payload) => {
    const res = await authApi.register(payload);

    if (isNeedsVerification(res)) {
      set({ pendingPhone: res.phone, resendAfter: res.resendAfter });
      return res;
    }

    await setAccessToken(res.accessToken);
    set({ status: 'authenticated', user: res.user, pendingPhone: null });
    return res;
  },

  verifyOtp: async (code) => {
    const phone = getState().pendingPhone;
    if (!phone) throw new Error('شماره‌ای برای تأیید ثبت نشده است.');

    const res = await authApi.verifyOtp({ phone, code });
    await setAccessToken(res.accessToken);
    set({ status: 'authenticated', user: res.user, pendingPhone: null });
    return res.user;
  },

  resendOtp: async () => {
    const phone = getState().pendingPhone;
    if (!phone) return;
    const res = await authApi.resendOtp(phone);
    set({ resendAfter: res.resendAfter });
  },

  /** Call after actions that change the user — e.g. creating a center sets centerId. */
  refreshUser: async () => {
    try {
      const user = await authApi.fetchMe();
      set({ user });
    } catch {
      /* keep the stale user rather than bouncing them out */
    }
  },

  updateProfile: async (payload) => {
    const updated = await authApi.updateProfile(payload);
    // The endpoint returns the fresh user, so no extra /auth/me round trip.
    set({ user: updated });
  },

  logout: async () => {
    await clearTokens();
    set({ status: 'unauthenticated', user: null, pendingPhone: null });
  },
}));

/**
 * Wire the api layer's 401 handler to the store. Called once from the root
 * layout so an expired token anywhere signs the user out everywhere.
 */
export function installAuthInterceptor() {
  setUnauthorizedHandler(() => {
    void useAuthStore.getState().logout();
  });
}

/** Convenience selectors — avoid subscribing screens to the whole store. */
export const selectUser = (s: AuthState) => s.user;
export const selectStatus = (s: AuthState) => s.status;
export const selectHasCenter = (s: AuthState) => Boolean(s.user?.centerId);