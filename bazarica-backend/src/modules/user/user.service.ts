import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { NewUserReport, UserReport } from "./user.interface.js";

const db = client.db("Bazarica");
export const reportsCollection: Collection<UserReport> = db.collection("reports");
const productCollection = db.collection("all-product");
const orderCollection = db.collection("all-orders");
const usersCollection = db.collection("users");

export const insertReport = async (doc: NewUserReport) => {
  return reportsCollection.insertOne(doc);
};

export const findUserReportsWithDetails = async () => {
  return reportsCollection.aggregate([
    {
      $lookup: {
        from: "all-product",
        localField: "productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "all-orders",
        localField: "orderId",
        foreignField: "_id",
        as: "order",
      },
    },
    { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
    { $sort: { createdAt: -1 } },
  ]).toArray();
};

export const resolveReportById = async (id: string) => {
  return reportsCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { status: "resolved", updatedAt: new Date() } }
  );
};

export const findVendors = async () => {
  return usersCollection
    .find({ role: "seller" })
    .project({ name: 1, email: 1, storeName: 1, storeId: 1, image: 1 })
    .toArray();
};
