/**
 * Mirrors `model Center` in schema.prisma and `CreateCenterDto`.
 * Verified against the backend — do not add fields that aren't in the DTO,
 * the ValidationPipe runs with forbidNonWhitelisted and will reject them.
 */

export type CenterStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';

export type CenterCategory = {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
};

export type Center = {
  id: string;
  ownerId: string;
  categoryId: string;
  category?: CenterCategory;
  name: string;
  description?: string | null;
  logo?: string | null;
  address?: string | null;
  city?: string | null;
  lat?: number | null;
  lng?: number | null;
  status: CenterStatus;
  createdAt: string;
  updatedAt: string;
};

/** Exactly the fields CreateCenterDto accepts — nothing more. */
export type CreateCenterPayload = {
  name: string;
  categoryId: string;
  description?: string;
  address?: string;
  city?: string;
  lat?: number;
  lng?: number;
};

export type UpdateCenterPayload = Partial<CreateCenterPayload>;

export const CENTER_STATUS_LABELS: Record<CenterStatus, string> = {
  PENDING: 'در انتظار تأیید',
  ACTIVE: 'فعال',
  SUSPENDED: 'معلق',
};