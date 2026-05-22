import { z } from "zod";

export const toggleFavoriteSchema = z.object({
  userEmail: z.string().email(),
  productId: z.string().min(1),
});

export type ToggleFavoriteInput = z.infer<typeof toggleFavoriteSchema>;
