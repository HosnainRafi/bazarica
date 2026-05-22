import { ObjectId } from "mongodb";

export interface AdminDashboardData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  totalSellers: number;
  pendingSellerRequests: number;
  pendingContacts: number;
}
