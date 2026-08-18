import { del, get, post } from '@/lib/api';
import { Endpoints } from '@/lib/constants';

import type { CreateWeeklyShiftPayload, WeeklyShift } from './types';

export function fetchShifts(
  centerId: string,
  memberId: string,
): Promise<WeeklyShift[]> {
  return get<WeeklyShift[]>(Endpoints.shifts(centerId, memberId));
}

export function createShift(
  centerId: string,
  memberId: string,
  payload: CreateWeeklyShiftPayload,
): Promise<WeeklyShift> {
  return post<WeeklyShift>(Endpoints.shifts(centerId, memberId), payload);
}

export function deleteShift(
  centerId: string,
  memberId: string,
  shiftId: string,
): Promise<unknown> {
  return del(Endpoints.shift(centerId, memberId, shiftId));
}