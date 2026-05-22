import { ObjectId } from "mongodb";

export interface WithdrawRequest {
  _id?: ObjectId;
  vendorId: string;
  requestAmount: number;
  chargeAmount: number;
  payableAmount: number;
  methodType: string;
  paymentDetails: Record<string, any>;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  requestDate: Date;
  updatedAt?: Date;
  paidAt?: Date;
}
