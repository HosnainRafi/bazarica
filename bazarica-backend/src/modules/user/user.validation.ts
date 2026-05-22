import { z } from "zod";

export const addReportSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  productId: z.string().optional(),
  userEmail: z.string().email("Invalid email"),
  message: z.string().min(1, "Message is required"),
});

export type AddReportInput = z.infer<typeof addReportSchema>;
