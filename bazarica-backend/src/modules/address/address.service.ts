import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { Address } from "./address.interface.js";

const db = client.db("Bazarica");
const addressCollection: Collection<Address> =
  db.collection("addressCollection");

export const createAddress = async (
  userId: string,
  data: Record<string, any>,
) => {
  if (data.isDefault) {
    await addressCollection.updateMany(
      { userId },
      { $set: { isDefault: false } },
    );
  }

  const newAddress: Address = {
    ...data,
    userId,
    createdAt: new Date(),
  };

  const result = await addressCollection.insertOne(newAddress);
  return { _id: result.insertedId, ...newAddress };
};

export const getUserAddresses = async (userId: string) => {
  return addressCollection
    .find({ userId })
    .sort({ isDefault: -1, createdAt: -1 })
    .toArray();
};

export const getAllAddresses = async () => {
  return addressCollection.find({}).sort({ createdAt: -1 }).toArray();
};

export const updateAddress = async (
  id: string,
  userId: string,
  data: Record<string, any>,
) => {
  if (data.isDefault) {
    await addressCollection.updateMany(
      { userId },
      { $set: { isDefault: false } },
    );
  }

  const result = await addressCollection.findOneAndUpdate(
    { _id: new ObjectId(id), userId },
    { $set: data },
    { returnDocument: "after" },
  );

  return result;
};

export const deleteAddress = async (id: string, userId: string) => {
  return addressCollection.deleteOne({
    _id: new ObjectId(id),
    userId,
  });
};
