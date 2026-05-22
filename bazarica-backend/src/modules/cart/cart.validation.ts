import { z } from "zod";

export const addToCartSchema = z.object({
  userEmail: z.string().email(),
  productId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  selectedColor: z.string().optional(),
  selectedSize: z.string().optional(),
});

export const updateCartQuantitySchema = z.object({
  quantity: z.number().int().positive("Quantity must be positive"),
});

export const clearCartSchema = z.object({
  cartIds: z.array(z.string().min(1)).min(1, "At least one cart ID required"),
});

export const checkoutSummarySchema = z.object({
  cartIds: z.array(z.string().min(1)).min(1),
});

export const deliveryChargeSchema = z.object({
  customerCityId: z.string().min(1),
  items: z.array(z.object({
    vendorCityId: z.string().min(1),
    weight: z.number().positive(),
    quantity: z.number().int().positive(),
  })).min(1),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartQuantityInput = z.infer<typeof updateCartQuantitySchema>;
