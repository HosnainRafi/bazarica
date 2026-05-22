import { ObjectId } from "mongodb";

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
