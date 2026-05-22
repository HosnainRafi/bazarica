import { ObjectId } from "mongodb";

export interface Question {
  _id?: ObjectId;
  productId: string;
  userName: string;
  userEmail: string;
  question: string;
  reply?: string;
  repliedBy?: string;
  repliedAt?: Date;
  seen?: boolean;
  createdAt: Date;
}
