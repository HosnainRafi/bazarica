import { ObjectId } from "mongodb";

export interface SellerRequest {
  _id?: ObjectId;
  name: string;
  email: string;
  phone: string;
  storeName: string;
  address: string;
  nidNumber?: string;
  status: "pending" | "approved" | "rejected";
  assignedCourier?: string;
  createdAt: Date;
  updatedAt?: Date;
}
