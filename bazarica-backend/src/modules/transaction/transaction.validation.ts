import { z } from "zod";

export const addPaymentMethodSchema = z.object({
  methodType: z.enum(["bKash", "bank"]),
  details: z.object({
    name: z.string().optional(),
    phoneNumber: z.string().optional(),
    accountNumber: z.string().optional(),
    bankName: z.string().optional(),
    branchName: z.string().optional(),
  }),
});

export type AddPaymentMethodInput = z.infer<typeof addPaymentMethodSchema>;
