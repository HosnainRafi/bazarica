import { ObjectId } from "mongodb";

export type ReviewTargetType = "product" | "store";

export interface Review {
  _id?: ObjectId;
  entityType: ReviewTargetType;
  entityId: string;
  productId?: string;
  storeId?: string;
  userName: string;
  userEmail?: string;
  userImage?: string;
  rating: number;
  review: string;
  createdAt: Date;
}
