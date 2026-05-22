import { ObjectId } from "mongodb";

export interface VendorPaymentMethod {
  _id?: ObjectId;
  vendorId: string;
  vendorName?: string;
  methodType: "bKash" | "bank";
  details: {
    name?: string;
    phoneNumber?: string;
    accountNumber?: string;
    bankName?: string;
    branchName?: string;
  };
  isLocked: boolean;
  createdAt: Date;
  updatedAt?: Date;
}
