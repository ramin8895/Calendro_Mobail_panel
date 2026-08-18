import { get, patch, post } from '@/lib/api';
import { Endpoints } from '@/lib/constants';
import { toEnglishDigits } from '@/lib/format';

import type {
  AuthResponse,
  AuthSuccess,
  ChangePasswordPayload,
  LoginPayload,
  NeedsVerification,
  RegisterPayload,
  UpdateProfilePayload,
  User,
  VerifyOtpPayload,
} from './types';

/**
 * Phone numbers are always normalized to English digits before hitting the
 * API — a Persian-keyboard "۰۹۱۲..." would otherwise fail backend validation.
 */
function normalizePhone(phone: string): string {
  return toEnglishDigits(phone).replace(/\s/g, '');
}

export function login(payload: LoginPayload): Promise<AuthResponse> {
  return post<AuthResponse>(Endpoints.login, {
    ...payload,
    phone: normalizePhone(payload.phone),
  });
}

export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return post<AuthResponse>(Endpoints.register, {
    ...payload,
    phone: normalizePhone(payload.phone),
  });
}

export function verifyOtp(payload: VerifyOtpPayload): Promise<AuthSuccess> {
  return post<AuthSuccess>(Endpoints.verifyOtp, {
    phone: normalizePhone(payload.phone),
    code: toEnglishDigits(payload.code),
  });
}

export function resendOtp(phone: string): Promise<NeedsVerification> {
  return post<NeedsVerification>(Endpoints.resendOtp, {
    phone: normalizePhone(phone),
  });
}

export function fetchMe(): Promise<User> {
  return get<User>(Endpoints.me);
}

export function updateProfile(payload: UpdateProfilePayload): Promise<User> {
  const body: Record<string, unknown> = {};

  // Both fields are @IsOptional — omit rather than send empty strings.
  // An empty email in particular would fail @IsEmail.
  const fullName = payload.fullName?.trim();
  if (fullName) body.fullName = fullName;

  const email = payload.email?.trim();
  if (email) body.email = email;

  return patch<User>(Endpoints.updateProfile, body);
}

export function changePassword(
  payload: ChangePasswordPayload,
): Promise<unknown> {
  return patch(Endpoints.changePassword, payload);
}