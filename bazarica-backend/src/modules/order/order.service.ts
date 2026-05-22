import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { Order } from "./order.interface.js";

const db = client.db("Bazarica");

export const orderCollection: Collection = db.collection("all-orders");
export const productCollection: Collection = db.collection("all-product");
export const usersCollection: Collection = db.collection("users");
export const withdrawRequestCollection: Collection = db.collection("withdraw-requests");
export const transactionCollection: Collection = db.collection("vendor-transaction-methods");

export const insertOrder = async (orderData: Record<string, any>) => {
  return orderCollection.insertOne(orderData);
};

export const findOrdersByCustomerEmail = async (email: string) => {
  return orderCollection
    .find({ "customer.email": email })
    .sort({ createdAt: -1 })
    .toArray();
};

export const findOrderById = async (id: string) => {
  return orderCollection.findOne({ _id: new ObjectId(id) });
};

export const findAllOrders = async (query: Record<string, any>) => {
  return orderCollection.find(query).sort({ createdAt: -1 }).toArray();
};

export const findVendorsByEmails = async (emails: string[]) => {
  return usersCollection
    .find({ email: { $in: emails }, role: "seller" })
    .toArray();
};

export const findProductById = async (id: string) => {
  return productCollection.findOne({ _id: new ObjectId(id) });
};

export const decrementStock = async (productId: string, quantity: number) => {
  return productCollection.updateOne(
    { _id: new ObjectId(productId) },
    { $inc: { stock: -quantity } }
  );
};
