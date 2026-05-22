import { z } from "zod";

export const postContactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  subject: z.string().optional(),
  message: z.string().min(1, "Message is required"),
});

export type PostContactInput = z.infer<typeof postContactSchema>;
