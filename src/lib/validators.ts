import { MIN_PASSWORD_LENGTH } from '@/features/auth/types';

import { toEnglishDigits, toPersianDigits } from './format';

/** Iranian mobile numbers: 11 digits, starting with 09. */
export function isValidIranPhone(phone: string): boolean {
  const digits = toEnglishDigits(phone).replace(/\D/g, '');
  return /^09\d{9}$/.test(digits);
}

export function phoneError(phone: string): string | undefined {
  if (!phone) return 'شماره موبایل را وارد کنید.';
  if (!isValidIranPhone(phone)) return 'شماره موبایل معتبر نیست.';
  return undefined;
}

export function passwordError(password: string): string | undefined {
  if (!password) return 'رمز عبور را وارد کنید.';
  // Must match the backend's @MinLength — a stricter client rule would reject
  // passwords the server would happily accept.
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `رمز عبور باید حداقل ${toPersianDigits(MIN_PASSWORD_LENGTH)} کاراکتر باشد.`;
  }
  return undefined;
}

export function fullNameError(name: string): string | undefined {
  if (!name.trim()) return 'نام و نام‌خانوادگی را وارد کنید.';
  if (name.trim().length < 3) return 'نام وارد شده کوتاه است.';
  return undefined;
}

export function confirmPasswordError(
  password: string,
  confirm: string,
): string | undefined {
  if (!confirm) return 'تکرار رمز عبور را وارد کنید.';
  if (password !== confirm) return 'رمز عبور و تکرار آن یکسان نیستند.';
  return undefined;
}