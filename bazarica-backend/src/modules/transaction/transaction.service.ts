import { Collection } from "mongodb";
import client from "../../config/db.js";
import { VendorPaymentMethod } from "./transaction.interface.js";

const db = client.db("Bazarica");
export const transactionMethodsCollection: Collection<VendorPaymentMethod> =
  db.collection("vendor-transaction-methods");

export const upsertPaymentMethod = async (
  vendorId: string,
  data: Record<string, any>,
) => {
  return transactionMethodsCollection.updateOne(
    { vendorId },
    {
      $set: { ...data, isLocked: true, updatedAt: new Date() },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
};

export const findAllPaymentMethods = async () => {
  return transactionMethodsCollection.find().toArray();
};

export const findPaymentMethodByVendorId = async (vendorId: string) => {
  return transactionMethodsCollection.findOne({ vendorId });
};
