import { z } from "zod";

export const submitSellerRequestSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  storeName: z.string().min(1),
  address: z.string().min(1),
  nidNumber: z.string().optional(),
});

export const updateSellerRequestStatusSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  assignedCourier: z.string().optional(),
});

export type SubmitSellerRequestInput = z.infer<typeof submitSellerRequestSchema>;
export type UpdateSellerRequestStatusInput = z.infer<typeof updateSellerRequestStatusSchema>;
