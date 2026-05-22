import { z } from "zod";

export const createAddressSchema = z.object({
  fullName: z.string().min(1).optional(),
  phone: z.string().optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  area: z.string().optional(),
  streetAddress: z.string().optional(),
  postalCode: z.string().optional(),
  isDefault: z.boolean().optional(),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;

export const updateAddressSchema = createAddressSchema.partial();

export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
