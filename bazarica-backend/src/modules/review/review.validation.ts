import { z } from "zod";

export const postReviewSchema = z
  .object({
    entityType: z.enum(["product", "store"]).default("product"),
    entityId: z.string().min(1),
    productId: z.string().min(1).optional(),
    storeId: z.string().min(1).optional(),
    userName: z.string().min(1),
    userEmail: z.string().email().optional(),
    userImage: z.string().url().optional().or(z.literal("")).optional(),
    rating: z.number().min(1).max(5),
    review: z.string().min(1),
  })
  .superRefine((value, ctx) => {
    if (value.entityType === "product" && !value.productId && value.entityId) {
      return;
    }

    if (value.entityType === "store" && !value.storeId && value.entityId) {
      return;
    }

    if (value.entityType === "product" && value.storeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "storeId is not valid for product reviews",
        path: ["storeId"],
      });
    }

    if (value.entityType === "store" && value.productId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "productId is not valid for store reviews",
        path: ["productId"],
      });
    }
  });

export type PostReviewInput = z.infer<typeof postReviewSchema>;
