export type Role = 'SUPER_ADMIN' | 'CENTER_OWNER' | 'STAFF' | 'CUSTOMER';

export type User = {
  id: string;
  /** Backend returns `fullName`, not `name`. */
  fullName: string;
  phone: string;
  email?: string | null;
  role: Role;
  /** Null until the owner has created their center. */
  centerId?: string | null;
  phoneVerifiedAt?: string | null;
};

export type LoginPayload = {
  phone: string;
  password: string;
};

export type RegisterPayload = {
  fullName: string;
  phone: string;
  password: string;
};

/** Returned when the account exists and the phone is already verified. */
export type AuthSuccess = {
  accessToken: string;
  user: User;
};

/**
 * Returned when the phone is not verified yet — note there is NO token here.
 * The user must complete OTP verification first.
 */
export type NeedsVerification = {
  needsVerification: true;
  phone: string;
  /** Seconds until the current OTP expires. */
  expiresIn: number;
  /** Seconds until a new OTP can be requested. */
  resendAfter: number;
};

export type AuthResponse = AuthSuccess | NeedsVerification;

export function isNeedsVerification(
  res: AuthResponse,
): res is NeedsVerification {
  return (res as NeedsVerification).needsVerification === true;
}

export type VerifyOtpPayload = {
  phone: string;
  code: string;
};

/** Exactly UpdateProfileDto — both fields optional. */
export type UpdateProfilePayload = {
  fullName?: string;
  email?: string;
};

/** Exactly ChangePasswordDto. newPassword must be at least 6 chars. */
export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

/** Server-side minimum for a new password (class-validator @MinLength(6)). */
export const MIN_PASSWORD_LENGTH = 6;