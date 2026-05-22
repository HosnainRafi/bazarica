import { z } from "zod";

export const updateProductByAdminSchema = z.object({
  name: z.string().optional(),
  price: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  status: z.string().optional(),
});

export type UpdateProductByAdminInput = z.infer<typeof updateProductByAdminSchema>;
