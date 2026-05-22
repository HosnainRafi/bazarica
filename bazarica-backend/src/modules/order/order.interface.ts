import { ObjectId } from "mongodb";

export type OrderStatus =
  | "pending"
  | "pending_admin_approval"
  | "pending_vendor_approval"
  | "accepted"
  | "confirmed"
  | "partially_accepted"
  | "processing"
  | "delivered"
  | "rejected";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  vendorEmail: string;
  vendorName: string;
  vendorId: string;
  weight?: number;
  selectedColor?: string;
  selectedSize?: string;
  shipmentStatus?: string;
  payoutStatus?: string;
  deliveredAt?: Date;
}

export interface Order {
  _id?: ObjectId;
  customerEmail: string;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryCharge: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt?: Date;
}

export interface VendorWallet {
  vendorEmail: string;
  grossSales: number;
  withdrawable: number;
  pending: number;
  withdrawn: number;
}
