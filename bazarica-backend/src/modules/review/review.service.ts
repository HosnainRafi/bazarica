import { Collection } from "mongodb";
import client from "../../config/db.js";
import { Review } from "./review.interface.js";

const db = client.db("Bazarica");
export const reviewCollection: Collection<Review> = db.collection("all-review");

export const findReviewsByProductId = async (productId: string) => {
  return reviewCollection.find({ productId }).toArray();
};

export const insertReview = async (reviewData: Record<string, any>) => {
  return reviewCollection.insertOne(reviewData as any);
};
