export type Weekday =
  | 'SATURDAY'
  | 'SUNDAY'
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY';

export type WeeklyShift = {
  id: string;
  memberId: string;
  weekday: Weekday;
  /** "09:00" — plain string, exactly as the DTO's regex expects. */
  startTime: string;
  endTime: string;
  isActive: boolean;
};

/** Exactly CreateWeeklyShiftDto. */
export type CreateWeeklyShiftPayload = {
  weekday: Weekday;
  startTime: string;
  endTime: string;
};

/** Iranian week starts on Saturday — this is the display order. */
export const WEEKDAY_ORDER: Weekday[] = [
  'SATURDAY',
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
];

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  SATURDAY: 'شنبه',
  SUNDAY: 'یکشنبه',
  MONDAY: 'دوشنبه',
  TUESDAY: 'سه‌شنبه',
  WEDNESDAY: 'چهارشنبه',
  THURSDAY: 'پنجشنبه',
  FRIDAY: 'جمعه',
};

/** "09:30" → 570. Used for ordering and overlap checks. */
export function toMinutes(time: string): number {
  const [h, m] = time.split(':');
  return Number(h) * 60 + Number(m);
}

/** True when two ranges on the same day overlap at all. */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return (
    toMinutes(aStart) < toMinutes(bEnd) && toMinutes(aEnd) > toMinutes(bStart)
  );
}