import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { SellerRequest } from "./seller.interface.js";

const db = client.db("Bazarica");
export const sellerRequestCollection: Collection<SellerRequest> = db.collection("seller-requests");

export const insertSellerRequest = async (data: Record<string, any>) => {
  return sellerRequestCollection.insertOne(data as any);
};

export const findAllSellerRequests = async () => {
  return sellerRequestCollection.find().sort({ createdAt: -1 }).toArray();
};

export const updateRequestStatus = async (id: string, updateData: Record<string, any>) => {
  return sellerRequestCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...updateData, updatedAt: new Date() } }
  );
};
