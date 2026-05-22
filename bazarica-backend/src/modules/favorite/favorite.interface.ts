import { ObjectId } from "mongodb";

export interface Favorite {
  _id?: ObjectId;
  userEmail: string;
  productId: string;
  createdAt: Date;
}
