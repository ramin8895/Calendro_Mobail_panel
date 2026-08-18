import { get, patch } from '@/lib/api';
import { Endpoints } from '@/lib/constants';

import type { AppointmentStatus, CenterAppointment } from './types';

export function fetchCenterAppointments(
  centerId: string,
): Promise<CenterAppointment[]> {
  return get<CenterAppointment[]>(Endpoints.centerAppointments(centerId));
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<CenterAppointment> {
  return patch<CenterAppointment>(Endpoints.appointmentStatus(id), { status });
}