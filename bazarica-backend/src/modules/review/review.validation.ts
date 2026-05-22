import { z } from "zod";

export const postReviewSchema = z.object({
  productId: z.string().min(1),
  userName: z.string().min(1),
  userEmail: z.string().email(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(1),
});

export type PostReviewInput = z.infer<typeof postReviewSchema>;
