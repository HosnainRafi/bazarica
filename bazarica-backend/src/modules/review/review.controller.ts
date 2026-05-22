import { Request, Response } from "express";
import * as reviewService from "./review.service.js";

export const getReviews = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const reviews = await reviewService.findReviewsByProductId(id);
    res.status(200).json(reviews);
  } catch (error) {
    console.error("Get reviews error:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
};

export const postReview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const reviewData = { ...req.body, createdAt: new Date() };
    const result = await reviewService.insertReview(reviewData);
    res
      .status(201)
      .json({ message: "Review posted", insertedId: result.insertedId });
  } catch (error) {
    console.error("Post review error:", error);
    res.status(500).json({ error: "Failed to post review" });
  }
};
