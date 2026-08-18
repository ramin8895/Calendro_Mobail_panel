import axios, { AxiosRequestConfig } from 'axios';

import { API_PREFIX, API_URL, REQUEST_TIMEOUT_MS } from './constants';
import { toApiError } from './errors';
import { getAccessToken } from './secure-storage';

/**
 * The ONLY place axios is configured. Never call axios or fetch directly
 * from a component or screen.
 */
export const client = axios.create({
  baseURL: `${API_URL}${API_PREFIX}`,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Registered by the auth store at startup. Kept as a callback instead of a
 * direct import so lib/ never depends on features/ (which would create a
 * require cycle: store → api → store).
 */
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/** Endpoints that must NOT trigger a global logout on 401. */
const PUBLIC_PATHS = ['/auth/login', '/auth/register', '/auth/verify-otp', '/auth/resend-otp'];

client.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const url = axios.isAxiosError(error) ? (error.config?.url ?? '') : '';
    const isPublic = PUBLIC_PATHS.some((p) => url.includes(p));

    // A 401 on a protected route means the token is dead — sign out.
    // A 401 on /auth/login just means wrong credentials.
    if (status === 401 && !isPublic) {
      onUnauthorized?.();
    }

    return Promise.reject(toApiError(error));
  },
);

/** Thin typed helpers so callers don't repeat `.data` everywhere. */
export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await client.get<T>(url, config);
  return res.data;
}

export async function post<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await client.post<T>(url, body, config);
  return res.data;
}

export async function patch<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await client.patch<T>(url, body, config);
  return res.data;
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await client.delete<T>(url, config);
  return res.data;
}