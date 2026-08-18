import type { BadgeTone } from '@/components/ui';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'DONE'
  | 'NO_SHOW';

/**
 * Shape returned by GET /appointments/center/:centerId.
 * The controller includes service{name}, member{fullName} and
 * customer{fullName, phone} — nothing else, so don't reference other relations.
 */
export type CenterAppointment = {
  id: string;
  customerId: string;
  centerId: string;
  memberId: string;
  serviceId: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  /** Prisma Decimal is serialized as a string over JSON. */
  priceSnapshot: string | number;
  durationSnapshot: number;
  note?: string | null;
  createdAt: string;

  service?: { name: string } | null;
  member?: { fullName: string } | null;
  customer?: { fullName: string | null; phone: string } | null;
};

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'در انتظار تأیید',
  CONFIRMED: 'تأیید شده',
  CANCELLED: 'لغو شده',
  DONE: 'انجام شده',
  NO_SHOW: 'عدم مراجعه',
};

export const STATUS_TONES: Record<AppointmentStatus, BadgeTone> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  CANCELLED: 'danger',
  DONE: 'primary',
  NO_SHOW: 'neutral',
};

/**
 * What an owner may change a booking to, from its current state.
 * Terminal states have no transitions — mirrors the service's own rules.
 */
export const OWNER_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['DONE', 'NO_SHOW', 'CANCELLED'],
  CANCELLED: [],
  DONE: [],
  NO_SHOW: [],
};