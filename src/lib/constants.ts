import Constants from 'expo-constants';

/**
 * Single source of truth for the backend URL.
 * Override per-environment with EXPO_PUBLIC_API_URL in .env / EAS build profile.
 */
export const API_URL =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'https://api.calendro.ir';

/**
 * If the NestJS app uses `app.setGlobalPrefix('api')`, set this to '/api'.
 * Keeping it here means fixing a wrong guess is a one-line change.
 */
export const API_PREFIX = '';

/** Iranian networks are slow and lossy — be generous but not infinite. */
export const REQUEST_TIMEOUT_MS = 20000;

/**
 * Digit count of the ippanel OTP code. Common values are 5 or 6 —
 * confirm against the backend's OTP generation and adjust this one line
 * if the verify-otp screen rejects a correctly-typed code.
 */
export const OTP_CODE_LENGTH = 5;

/** expo-secure-store keys. Values must be < 2048 bytes. */
export const StorageKeys = {
  accessToken: 'calendro.accessToken',
  refreshToken: 'calendro.refreshToken',
} as const;

export const Endpoints = {
  login: '/auth/login',
  register: '/auth/register',
  verifyOtp: '/auth/verify-otp',
  resendOtp: '/auth/resend-otp',
  me: '/auth/me',
  updateProfile: '/auth/me',
  changePassword: '/auth/change-password',
  updateProfile: '/auth/me',
  changePassword: '/auth/change-password',

  centers: '/centers',
  /** Returns an ARRAY of the owner's centers (a user may own several). */
  myCenters: '/centers/my',
  center: (id: string) => `/centers/${id}`,
  /** Public: must stay declared before ':id' in the controller. */
  centerCategories: '/centers/categories',

  /** Owner-only. Returns EVERY appointment for the center, newest first —
   *  no date filter or pagination, so filtering happens client-side. */
  centerAppointments: (centerId: string) => `/appointments/center/${centerId}`,
  appointmentStatus: (id: string) => `/appointments/${id}/status`,

  /** Nested under the center. GET is public; POST/DELETE need ownership. */
  services: (centerId: string) => `/centers/${centerId}/services`,
  service: (centerId: string, id: string) => `/centers/${centerId}/services/${id}`,

  members: (centerId: string) => `/centers/${centerId}/members`,
  member: (centerId: string, id: string) => `/centers/${centerId}/members/${id}`,
  memberServices: (centerId: string, memberId: string) =>
    `/centers/${centerId}/members/${memberId}/services`,
  memberService: (centerId: string, memberId: string, serviceId: string) =>
    `/centers/${centerId}/members/${memberId}/services/${serviceId}`,

  /** Recurring weekly shifts. There is no ShiftException endpoint yet. */
  shifts: (centerId: string, memberId: string) =>
    `/centers/${centerId}/members/${memberId}/shifts`,
  shift: (centerId: string, memberId: string, shiftId: string) =>
    `/centers/${centerId}/members/${memberId}/shifts/${shiftId}`,

  /** Public slot calculation — note this route is NOT nested under a center. */
  availability: (memberId: string) => `/members/${memberId}/availability`,
} as const;