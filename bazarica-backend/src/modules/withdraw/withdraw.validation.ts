import { z } from "zod";

export const requestWithdrawSchema = z.object({
  amount: z.union([z.string(), z.number()]).transform(Number),
  chargeAmount: z.union([z.string(), z.number()]).transform(Number),
  payableAmount: z.union([z.string(), z.number()]).transform(Number),
});

export type RequestWithdrawInput = z.infer<typeof requestWithdrawSchema>;

export const updateWithdrawStatusSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  reason: z.string().optional(),
});

export type UpdateWithdrawStatusInput = z.infer<
  typeof updateWithdrawStatusSchema
>;
