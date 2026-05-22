import { z } from "zod";

export const reportRequestTypeSchema = z.enum(["return", "exchange"]);
export const reportWorkflowStatusSchema = z.enum([
  "pending_vendor_review",
  "pending_admin_review",
  "approved",
  "rejected",
  "resolved",
]);
export const reportActorTypeSchema = z.enum(["vendor", "admin"]);

export const addReportSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  productId: z.string().optional(),
  userEmail: z.string().email("Invalid email"),
  requestType: reportRequestTypeSchema,
  message: z.string().min(1, "Message is required"),
});

export const updateReportStatusSchema = z.object({
  actorType: reportActorTypeSchema,
  actorEmail: z.string().email("Invalid email").optional(),
  status: z.enum(["approved", "rejected", "resolved"]),
  note: z.string().trim().max(1000).optional(),
});

export type AddReportInput = z.infer<typeof addReportSchema>;
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;
