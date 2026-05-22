import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../shared/types/express.js";
import * as questionService from "./question.service.js";

export const getQuestions = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const questions = await questionService.findQuestionsByProductId(id);
    res.status(200).json(questions);
  } catch (error) {
    console.error("Get questions error:", error);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
};

export const askQuestion = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const data = { ...req.body, createdAt: new Date(), seen: false };
    const result = await questionService.insertQuestion(data);
    res
      .status(201)
      .json({ message: "Question submitted", insertedId: result.insertedId });
  } catch (error) {
    console.error("Ask question error:", error);
    res.status(500).json({ error: "Failed to submit question" });
  }
};

export const replyQuestion = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { reply } = req.body;

    const question = await questionService.findQuestionById(id);
    if (!question) {
      res.status(404).json({ message: "Question not found" });
      return;
    }

    // Verify vendor owns the product
    const product = await questionService.findProductById(question.productId);
    if (!product || (product as any).vendorEmail !== req.user?.email) {
      res.status(403).json({ message: "Not authorized to reply" });
      return;
    }

    await questionService.updateQuestionReply(id, reply, req.user!.email);
    res.status(200).json({ message: "Reply added successfully" });
  } catch (error) {
    console.error("Reply question error:", error);
    res.status(500).json({ error: "Failed to reply" });
  }
};

export const getMyQuestions = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const email = req.user!.email;
    const questions = await questionService.findMyQuestions(email);
    res.status(200).json(questions);
  } catch (error) {
    console.error("Get my questions error:", error);
    res.status(500).json({ error: "Failed to fetch questions" });
  }
};

export const markQuestionSeen = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    await questionService.markAsSeen(id);
    res.status(200).json({ message: "Marked as seen" });
  } catch (error) {
    console.error("Mark seen error:", error);
    res.status(500).json({ error: "Failed to mark as seen" });
  }
};
