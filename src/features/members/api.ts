import { del, get, post } from '@/lib/api';
import { Endpoints } from '@/lib/constants';

import type {
  AssignServicePayload,
  CenterMember,
  CreateMemberPayload,
} from './types';

export function fetchMembers(centerId: string): Promise<CenterMember[]> {
  return get<CenterMember[]>(Endpoints.members(centerId));
}

export function createMember(
  centerId: string,
  payload: CreateMemberPayload,
): Promise<CenterMember> {
  const body: Record<string, unknown> = { fullName: payload.fullName.trim() };
  const title = payload.title?.trim();
  if (title) body.title = title;

  return post<CenterMember>(Endpoints.members(centerId), body);
}

export function deleteMember(centerId: string, id: string): Promise<unknown> {
  return del(Endpoints.member(centerId, id));
}

export function assignService(
  centerId: string,
  memberId: string,
  payload: AssignServicePayload,
): Promise<unknown> {
  const body: Record<string, unknown> = { serviceId: payload.serviceId };
  if (payload.customPrice !== undefined) body.customPrice = payload.customPrice;
  if (payload.customDuration !== undefined)
    body.customDuration = payload.customDuration;

  return post(Endpoints.memberServices(centerId, memberId), body);
}

export function unassignService(
  centerId: string,
  memberId: string,
  serviceId: string,
): Promise<unknown> {
  return del(Endpoints.memberService(centerId, memberId, serviceId));
}