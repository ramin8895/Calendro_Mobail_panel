const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** ۱۲۳ — for anything the user reads. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

/** 123 — always call this before sending a user-typed value to the API. */
export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/** 250000 → «۲۵۰,۰۰۰ تومان» */
export function formatPrice(value: number, withUnit = true): string {
  const grouped = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const persian = toPersianDigits(grouped);
  return withUnit ? `${persian} تومان` : persian;
}

/** 09123456789 → «۰۹۱۲ ۳۴۵ ۶۷۸۹» */
export function formatPhone(phone: string): string {
  const digits = toEnglishDigits(phone).replace(/\D/g, '');
  if (digits.length !== 11) return toPersianDigits(phone);
  return toPersianDigits(
    `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`,
  );
}