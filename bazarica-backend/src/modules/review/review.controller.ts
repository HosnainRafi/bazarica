import { Request, Response } from "express";
import { ReviewTargetType } from "./review.interface.js";
import * as reviewService from "./review.service.js";
import { postReviewSchema } from "./review.validation.js";

export const getReviews = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id as string;
    const requestedType = req.query.type;
    const entityType: ReviewTargetType =
      requestedType === "store" ? "store" : "product";
    const reviews = await reviewService.findReviews(entityType, id);
    const normalizedReviews = reviews.map((review) => {
      const legacyComment = (review as { comment?: string }).comment;

      return {
        ...review,
        entityType: review.entityType ?? "product",
        entityId: review.entityId ?? review.productId ?? id,
        review: review.review ?? legacyComment ?? "",
      };
    });
    res.status(200).json(normalizedReviews);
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
    const parsedReview = postReviewSchema.safeParse(req.body);

    if (!parsedReview.success) {
      res.status(400).json({
        error: "Invalid review payload",
        issues: parsedReview.error.flatten(),
      });
      return;
    }

    const reviewBody = parsedReview.data;
    const reviewData = {
      ...reviewBody,
      entityId:
        reviewBody.entityType === "store"
          ? reviewBody.storeId ?? reviewBody.entityId
          : reviewBody.productId ?? reviewBody.entityId,
      productId:
        reviewBody.entityType === "product"
          ? reviewBody.productId ?? reviewBody.entityId
          : undefined,
      storeId:
        reviewBody.entityType === "store"
          ? reviewBody.storeId ?? reviewBody.entityId
          : undefined,
      createdAt: new Date(),
    };

    const result = await reviewService.insertReview(reviewData);
    res
      .status(201)
      .json({ message: "Review posted", insertedId: result.insertedId });
  } catch (error) {
    console.error("Post review error:", error);
    res.status(500).json({ error: "Failed to post review" });
  }
};
