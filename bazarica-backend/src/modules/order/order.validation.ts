import { z } from "zod";

export const checkoutOrderSchema = z.object({
  customerEmail: z.string().email(),
  customerName: z.string().min(1),
  phone: z.string().min(1),
  address: z.string().min(1),
  items: z.array(z.object({
    productId: z.string().min(1),
    name: z.string().min(1),
    price: z.number().positive(),
    quantity: z.number().int().positive(),
    vendorEmail: z.string().email(),
    vendorName: z.string().min(1),
    vendorId: z.string().min(1),
  })).min(1, "At least one item required"),
  totalAmount: z.number().positive(),
  deliveryCharge: z.number().min(0),
  paymentMethod: z.string().min(1),
});

export const updateOrderStatusSchema = z.object({
  status: z.string().optional(),
  vendorEmail: z.string().email().optional(),
  shipmentStatus: z.string().optional(),
  adminMessage: z.string().optional(),
});

export type CheckoutOrderInput = z.infer<typeof checkoutOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
