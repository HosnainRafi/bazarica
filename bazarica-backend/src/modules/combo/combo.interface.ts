import { ObjectId } from "mongodb";

export interface ComboOfferProductSnapshot {
  productId: string;
  name: string;
  imageUrl?: string;
  areaId?: string;
  vendorId: string;
  vendorEmail: string;
  vendorName: string;
  brand?: string;
  category?: string;
  weight?: number;
  originalPrice: number;
  effectivePrice: number;
  flashSalePrice?: number | null;
}

export interface ComboOfferVersion {
  comboName: string;
  productIds: string[];
  items: ComboOfferProductSnapshot[];
  totalOriginalPrice: number;
  comboPrice: number;
  savings: number;
}

export interface ComboOfferRequest {
  type: "create" | "edit" | "activate" | "deactivate";
  status: "pending" | "approved" | "rejected";
  version?: ComboOfferVersion | null;
  requestedStatus?: "active" | "inactive" | null;
  requestedAt: Date;
  reviewedAt?: Date | null;
  rejectionReason?: string | null;
}

export interface ComboOffer {
  _id?: ObjectId;
  vendorId: string;
  vendorEmail: string;
  vendorName: string;
  currentVersion?: ComboOfferVersion | null;
  latestRequest?: ComboOfferRequest | null;
  isApproved: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
