import { del, get, patch, post } from '@/lib/api';
import { Endpoints } from '@/lib/constants';

import type {
  Center,
  CenterCategory,
  CreateCenterPayload,
  UpdateCenterPayload,
} from './types';

/**
 * Trims strings and drops empty optionals.
 *
 * This matters because the backend runs ValidationPipe with
 * forbidNonWhitelisted + optional string validators: sending `description: ""`
 * or an untrimmed value is a common source of a 400 on an otherwise valid form.
 */
function clean(payload: CreateCenterPayload | UpdateCenterPayload) {
  const out: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed === '') continue;
      out[key] = trimmed;
    } else {
      out[key] = value;
    }
  }

  return out;
}

export function fetchCenterCategories(): Promise<CenterCategory[]> {
  return get<CenterCategory[]>(Endpoints.centerCategories);
}

export function createCenter(payload: CreateCenterPayload): Promise<Center> {
  return post<Center>(Endpoints.centers, clean(payload));
}

/**
 * A user may own several centers, so this returns a list. An empty array is
 * the authoritative signal that onboarding is still needed — the User model
 * has no `centerId` field to check.
 */
export function fetchMyCenters(): Promise<Center[]> {
  return get<Center[]>(Endpoints.myCenters);
}

export function updateCenter(
  id: string,
  payload: UpdateCenterPayload,
): Promise<Center> {
  return patch<Center>(Endpoints.center(id), clean(payload));
}

export function deleteCenter(id: string): Promise<unknown> {
  return del(Endpoints.center(id));
}