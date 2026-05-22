import { ObjectId } from "mongodb";

export interface CartItem {
  _id?: ObjectId;
  userEmail: string;
  productId: string;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  vendorEmail?: string;
  vendorName?: string;
  productName?: string;
  price?: number;
  imageUrl?: string;
  createdAt?: Date;
}

export interface DeliveryChargeRequest {
  customerCityId: string;
  items: Array<{
    vendorCityId: string;
    weight: number;
    quantity: number;
  }>;
}
