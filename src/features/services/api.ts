import { del, get, post } from '@/lib/api';
import { Endpoints } from '@/lib/constants';

import type { CreateServicePayload, Service } from './types';

export function fetchServices(centerId: string): Promise<Service[]> {
  return get<Service[]>(Endpoints.services(centerId));
}

export function createService(
  centerId: string,
  payload: CreateServicePayload,
): Promise<Service> {
  const body: Record<string, unknown> = {
    name: payload.name.trim(),
    duration: payload.duration,
    price: payload.price,
  };

  // Optional string — omit rather than send an empty one.
  const description = payload.description?.trim();
  if (description) body.description = description;

  return post<Service>(Endpoints.services(centerId), body);
}

export function deleteService(centerId: string, id: string): Promise<unknown> {
  return del(Endpoints.service(centerId, id));
}