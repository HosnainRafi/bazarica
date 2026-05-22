import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { WithdrawRequest } from "./withdraw.interface.js";

const db = client.db("Bazarica");
const withdrawRequestCol: Collection<WithdrawRequest> =
  db.collection("withdraw-requests");
const paymentMethodCol = db.collection("vendor-transaction-methods");

export const getVendorPaymentMethod = async (vendorId: string) => {
  return paymentMethodCol.findOne({ vendorId });
};

export const createWithdrawRequest = async (
  data: Omit<WithdrawRequest, "_id">,
) => {
  return withdrawRequestCol.insertOne(data);
};

export const findWithdrawById = async (id: string) => {
  return withdrawRequestCol.findOne({ _id: new ObjectId(id) });
};

export const updateWithdrawStatus = async (
  id: string,
  updateData: Record<string, any>,
) => {
  return withdrawRequestCol.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateData },
  );
};

export const getAllWithdrawRequests = async () => {
  return withdrawRequestCol.find({}).sort({ requestDate: -1 }).toArray();
};

export const getVendorWithdrawRequests = async (vendorId: string) => {
  return withdrawRequestCol
    .find({ vendorId })
    .sort({ requestDate: -1 })
    .toArray();
};
