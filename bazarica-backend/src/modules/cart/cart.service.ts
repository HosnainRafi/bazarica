import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { CartItem } from "./cart.interface.js";

const db = client.db("Bazarica");

export const cartCollection: Collection<CartItem> = db.collection("all-cart");
const productCollection = db.collection("all-product");
const usersCollection = db.collection("users");

export const insertCartItem = async (data: Record<string, any>) => {
  return cartCollection.insertOne(data as any);
};

export const findCartByEmail = async (email: string) => {
  return cartCollection.find({ userEmail: email }).toArray();
};

export const findCartDetailsWithProducts = async (email: string) => {
  return cartCollection.aggregate([
    { $match: { userEmail: email } },
    { $addFields: { productObjId: { $toObjectId: "$productId" } } },
    {
      $lookup: {
        from: "all-product",
        localField: "productObjId",
        foreignField: "_id",
        as: "productDetails",
      },
    },
    { $unwind: "$productDetails" },
    {
      $project: {
        _id: 1,
        userEmail: 1,
        productId: 1,
        quantity: 1,
        selectedColor: 1,
        selectedSize: 1,
        product: "$productDetails",
      },
    },
  ]).toArray();
};

export const findCheckoutSummary = async (cartIds: string[]) => {
  const objectIds = cartIds.map((id) => new ObjectId(id));
  return cartCollection.aggregate([
    { $match: { _id: { $in: objectIds } } },
    { $addFields: { productObjId: { $toObjectId: "$productId" } } },
    {
      $lookup: {
        from: "all-product",
        localField: "productObjId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $project: {
        _id: 1,
        quantity: 1,
        selectedColor: 1,
        selectedSize: 1,
        product: {
          _id: "$product._id",
          name: "$product.name",
          price: "$product.price",
          status: "$product.status",
          flashSalePrice: "$product.flashSalePrice",
          weight: "$product.weight",
          brand: "$product.brand",
          warntyPolicy: "$product.warntyPolicy",
          returnPolicy: "$product.returnPolicy",
          imageUrl: "$product.imageUrl",
          category: "$product.category",
          vendorId: "$product.vendorId",
          vendorEmail: "$product.vendorEmail",
          vendorName: "$product.vendorName",
          storeId: "$product.storeId",
          areaId: "$product.areaId",
        },
      },
    },
  ]).toArray();
};

export const deleteCartItemById = async (id: string) => {
  return cartCollection.deleteOne({ _id: new ObjectId(id) });
};

export const updateQuantity = async (id: string, quantity: number) => {
  return cartCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { quantity } }
  );
};

export const deleteMultipleCartItems = async (cartIds: string[]) => {
  const objectIds = cartIds.map((id) => new ObjectId(id));
  return cartCollection.deleteMany({ _id: { $in: objectIds } });
};

export const findVendorsByEmails = async (emails: string[]) => {
  return usersCollection.find({ email: { $in: emails } }).toArray();
};
