import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";

const db = client.db("Bazarica");

export const productCollection: Collection = db.collection("all-product");
export const usersCollection: Collection = db.collection("users");
export const orderCollection: Collection = db.collection("all-orders");
export const reviewCollection: Collection = db.collection("all-review");
export const sellerRequestCollection: Collection = db.collection("seller-requests");
export const contactCollection: Collection = db.collection("contact-us");

export const getDashboardMetrics = async () => {
  const [totalUsers, totalProducts, totalOrders, totalSellers, pendingSellerRequests, pendingContacts] =
    await Promise.all([
      usersCollection.countDocuments(),
      productCollection.countDocuments(),
      orderCollection.countDocuments(),
      usersCollection.countDocuments({ role: "seller" }),
      sellerRequestCollection.countDocuments({ status: "pending" }),
      contactCollection.countDocuments(),
    ]);

  const revenueResult = await orderCollection
    .aggregate([
      { $match: { status: { $in: ["accepted", "delivered"] } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ])
    .toArray();

  const totalRevenue = revenueResult[0]?.total || 0;

  return { totalUsers, totalProducts, totalOrders, totalRevenue, totalSellers, pendingSellerRequests, pendingContacts };
};

export const updateProductById = async (id: string, updateData: Record<string, any>) => {
  return productCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...updateData, updatedAt: new Date() } }
  );
};
