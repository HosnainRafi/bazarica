import { ObjectId } from "mongodb";

export type ReportRequestType = "return" | "exchange";
export type ReportWorkflowStatus =
  | "pending_vendor_review"
  | "pending_admin_review"
  | "approved"
  | "rejected"
  | "resolved";

export interface ReportProductSnapshot {
  productId?: string | null;
  name: string;
  imageUrl?: string | null;
  price: number;
  quantity: number;
  selectedColor?: string | null;
  selectedSize?: string | null;
  vendorEmail?: string | null;
  vendorName?: string | null;
  vendorId?: string | null;
}

export interface ReportOrderSnapshot {
  orderId: string;
  status?: string | null;
  createdAt?: Date | null;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  trackingId?: string | null;
}

export interface ReportCustomerSnapshot {
  name?: string | null;
  email: string;
  phone?: string | null;
  address?: string | null;
}

export interface ReportDecision {
  status: "approved" | "rejected" | "resolved";
  actorType: "vendor" | "admin";
  actorEmail?: string | null;
  note?: string | null;
  createdAt: Date;
}

export interface UserReport {
  _id?: ObjectId;
  orderId: ObjectId;
  productId?: ObjectId | null;
  userEmail: string;
  requestType: ReportRequestType;
  message: string;
  reportImage?: string | null;
  status: ReportWorkflowStatus;
  vendorEmail?: string | null;
  vendorName?: string | null;
  vendorId?: string | null;
  productSnapshot: ReportProductSnapshot;
  orderSnapshot: ReportOrderSnapshot;
  customerSnapshot: ReportCustomerSnapshot;
  vendorDecision?: ReportDecision | null;
  adminDecision?: ReportDecision | null;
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
