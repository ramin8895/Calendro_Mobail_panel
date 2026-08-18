import jalaali from 'jalaali-js';

import { toPersianDigits } from './format';

const MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

const WEEKDAYS = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
];

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

function isValidDate(d: Date): boolean {
  return !Number.isNaN(d.getTime());
}

/** «۱۴ مرداد ۱۴۰۵» */
export function formatJalaliDate(value: string | Date): string {
  const d = toDate(value);
  if (!isValidDate(d)) return '—';
  const { jy, jm, jd } = jalaali.toJalaali(d);
  return `${toPersianDigits(jd)} ${MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
}

/** «۱۴۰۵/۰۵/۱۴» */
export function formatJalaliShort(value: string | Date): string {
  const d = toDate(value);
  if (!isValidDate(d)) return '—';
  const { jy, jm, jd } = jalaali.toJalaali(d);
  return toPersianDigits(`${jy}/${pad(jm)}/${pad(jd)}`);
}

/** «دوشنبه» */
export function formatWeekday(value: string | Date): string {
  const d = toDate(value);
  if (!isValidDate(d)) return '—';
  return WEEKDAYS[d.getDay()] ?? '';
}

/** «۱۴:۳۰» — device local time. */
export function formatTime(value: string | Date): string {
  const d = toDate(value);
  if (!isValidDate(d)) return '—:—';
  return toPersianDigits(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
}

export function isSameDay(a: string | Date, b: string | Date): boolean {
  const x = toDate(a);
  const y = toDate(b);
  if (!isValidDate(x) || !isValidDate(y)) return false;
  return (
    x.getFullYear() === y.getFullYear() &&
    x.getMonth() === y.getMonth() &&
    x.getDate() === y.getDate()
  );
}

export function isToday(value: string | Date): boolean {
  return isSameDay(value, new Date());
}

export function isFuture(value: string | Date): boolean {
  const d = toDate(value);
  return isValidDate(d) && d.getTime() > Date.now();
}

/** «امروز» / «فردا» / «دیروز» / «دوشنبه ۱۴ مرداد» */
export function formatDayLabel(value: string | Date): string {
  const d = toDate(value);
  if (!isValidDate(d)) return 'تاریخ نامشخص';

  const today = new Date();

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(d, today)) return 'امروز';
  if (isSameDay(d, tomorrow)) return 'فردا';
  if (isSameDay(d, yesterday)) return 'دیروز';

  const { jm, jd } = jalaali.toJalaali(d);
  return `${formatWeekday(d)} ${toPersianDigits(jd)} ${MONTHS[jm - 1]}`;
}

/** «۴۵ دقیقه» / «۱ ساعت و ۳۰ دقیقه» */
export function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes < 0) return '—';
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${toPersianDigits(h)} ساعت`;
  return `${toPersianDigits(h)} ساعت و ${toPersianDigits(m)} دقیقه`;
}