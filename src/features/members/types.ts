export type MemberService = {
  id: string;
  memberId: string;
  serviceId: string;
  customPrice?: string | number | null;
  customDuration?: number | null;
  service?: { id: string; name: string } | null;
};

export type CenterMember = {
  id: string;
  centerId: string;
  userId?: string | null;
  fullName: string;
  title?: string | null;
  avatar?: string | null;
  isActive: boolean;
  /**
   * Only present if MembersService.findByCenter includes the relation.
   * Treated as unknown when undefined — see MemberServicesSheet.
   */
  services?: MemberService[];
};

/** Exactly CreateMemberDto. */
export type CreateMemberPayload = {
  fullName: string;
  title?: string;
};

/** AssignServiceDto — customPrice/customDuration override the service defaults. */
export type AssignServicePayload = {
  serviceId: string;
  customPrice?: number;
  customDuration?: number;
};