import { ObjectId } from "mongodb";

export interface Review {
  _id?: ObjectId;
  productId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: Date;
}
