import { ObjectId } from "mongodb";

export interface VendorNotification {
  _id?: ObjectId;
  vendorId: string;
  vendorEmail?: string;
  type:
    | "free_delivery_auto_disabled"
    | "product_update_approved"
    | "product_update_rejected";
  title: string;
  message: string;
  seen: boolean;
  createdAt: Date;
  metadata?: {
    affectedProductCount?: number;
    reason?: string;
    productId?: string;
    productName?: string;
    rejectionReason?: string;
  };
}
