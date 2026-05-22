import { z } from "zod";

export const askQuestionSchema = z.object({
  productId: z.string().min(1),
  userName: z.string().min(1),
  userEmail: z.string().email(),
  question: z.string().min(1, "Question cannot be empty"),
});

export const replyQuestionSchema = z.object({
  reply: z.string().min(1, "Reply cannot be empty"),
});

export type AskQuestionInput = z.infer<typeof askQuestionSchema>;
export type ReplyQuestionInput = z.infer<typeof replyQuestionSchema>;
