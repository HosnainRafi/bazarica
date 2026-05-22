import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { Favorite } from "./favorite.interface.js";

const db = client.db("Bazarica");
export const favoriteCollection: Collection<Favorite> = db.collection("favorites");

export const findFavorite = async (userEmail: string, productId: string) => {
  return favoriteCollection.findOne({ userEmail, productId });
};

export const insertFavorite = async (userEmail: string, productId: string) => {
  return favoriteCollection.insertOne({ userEmail, productId, createdAt: new Date() });
};

export const removeFavorite = async (userEmail: string, productId: string) => {
  return favoriteCollection.deleteOne({ userEmail, productId });
};

export const findUserFavoritesWithProducts = async (userEmail: string) => {
  return favoriteCollection.aggregate([
    { $match: { userEmail } },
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
    { $sort: { createdAt: -1 } },
  ]).toArray();
};
