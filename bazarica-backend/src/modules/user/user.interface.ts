import { ObjectId } from "mongodb";

export interface UserReport {
  _id?: ObjectId;
  orderId: ObjectId;
  productId?: ObjectId | null;
  userEmail: string;
  message: string;
  reportImage?: string | null;
  status: "pending" | "resolved";
  createdAt: Date;
  updatedAt: Date;
}

export type NewUserReport = Omit<UserReport, "_id">;

export interface Vendor {
  _id?: ObjectId;
  email: string;
  name: string;
  role: string;
  storeName?: string;
  storeId?: string;
}
