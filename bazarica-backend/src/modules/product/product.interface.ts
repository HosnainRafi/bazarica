import { ObjectId } from "mongodb";

export interface ProductFreeDelivery {
  requestedStatus?: "active" | "inactive" | null;
  requestStatus?: "none" | "pending" | "approved" | "rejected";
  isActive?: boolean;
  requestedAt?: Date | null;
  reviewedAt?: Date | null;
  lastUpdatedBy?: "vendor" | "admin" | "system";
  lastAutoDisabledAt?: Date | null;
  lastAutoDisabledReason?: string | null;
}

export interface ProductPendingUpdate {
  fields: Record<string, any>;
  requestedAt: Date;
  status: "pending" | "approved" | "rejected";
  reviewedAt?: Date | null;
  rejectionReason?: string | null;
}

export interface Product {
  _id?: ObjectId;
  name: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  description: string;
  image: string;
  productImages?: string[];
  vendorEmail: string;
  vendorId: string;
  vendorName: string;
  vendorImage?: string;
  storeId?: string;
  storeName?: string;
  areaId?: string;
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "flashSale"
    | "flashSaleRequest";
  isHidden?: boolean;
  flashSaleExpiry?: Date;
  flashSalePrice?: number;
  freeDelivery?: ProductFreeDelivery;
  pendingUpdate?: ProductPendingUpdate | null;
  weight?: number;
  createdAt: Date;
  updatedAt?: Date;
}

export interface FlashSaleRequest {
  _id?: ObjectId;
  productId: ObjectId;
  vendorEmail: string;
  requestedPrice: number;
  originalPrice: number;
  status:
    | "pending"
    | "requested"
    | "approved"
    | "rejected"
    | "cancelled"
    | "reverted"
    | "live";
  requestedAt: Date;
  expiryDate?: Date;
}
