import { Collection, Filter } from "mongodb";
import client from "../../config/db.js";
import { Review, ReviewTargetType } from "./review.interface.js";

const db = client.db("Bazarica");
export const reviewCollection: Collection<Review> = db.collection("all-review");

export const findReviews = async (
  entityType: ReviewTargetType,
  entityId: string,
) => {
  const query: Filter<Review> =
    entityType === "product"
      ? {
          $or: [
            { entityType: "product", entityId },
            { productId: entityId, entityType: { $exists: false } as any },
          ],
        }
      : { entityType, entityId };

  return reviewCollection.find(query).sort({ createdAt: -1 }).toArray();
};

export const insertReview = async (reviewData: Review) => {
  return reviewCollection.insertOne(reviewData);
};
