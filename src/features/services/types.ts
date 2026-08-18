export type Service = {
  id: string;
  centerId: string;
  name: string;
  description?: string | null;
  /** Minutes. */
  duration: number;
  /** Prisma Decimal — arrives as a string over JSON. */
  price: string | number;
  isActive: boolean;
};

/**
 * Exactly CreateServiceDto. Note `duration` and `price` are validated with
 * @IsNumber — they must be sent as numbers, not strings from a TextInput.
 */
export type CreateServicePayload = {
  name: string;
  duration: number;
  price: number;
  description?: string;
};