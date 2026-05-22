import { z } from "zod";

export const addProductSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  category: z.string().min(1, "Category is required"),
  price: z.coerce.number().positive("Price must be positive"),
  discountPrice: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  vendorEmail: z.string().email("Invalid vendor email"),
  vendorId: z.string().min(1),
  vendorName: z.string().min(1),
  storeName: z.string().optional(),
  weight: z.coerce.number().positive().optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(3).optional(),
  price: z.coerce.number().positive().optional(),
  discountPrice: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  description: z.string().min(10).optional(),
  category: z.string().optional(),
  weight: z.coerce.number().positive().optional(),
});

export const flashSaleRequestSchema = z.object({
  flashSalePrice: z.coerce
    .number()
    .positive("Flash sale price must be positive"),
  flashSaleExpiry: z.string().datetime("Invalid expiry date"),
});

export type AddProductInput = z.infer<typeof addProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type FlashSaleRequestInput = z.infer<typeof flashSaleRequestSchema>;
