import { ObjectId } from "mongodb";
import { ComboOfferProductSnapshot } from "../combo/combo.interface.js";

export interface CartItem {
  _id?: ObjectId;
  userEmail: string;
  cartType?: "product" | "combo";
  productId?: string;
  comboId?: string;
  comboName?: string;
  comboPrice?: number;
  comboOriginalTotal?: number;
  comboSavings?: number;
  comboItems?: ComboOfferProductSnapshot[];
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
  vendorId?: string;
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
