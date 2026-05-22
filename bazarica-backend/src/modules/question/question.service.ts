import { ObjectId, Collection } from "mongodb";
import client from "../../config/db.js";
import { Question } from "./question.interface.js";

const db = client.db("Bazarica");
export const questionCollection: Collection<Question> = db.collection("product-questions");
const productCollection = db.collection("all-product");

export const findQuestionsByProductId = async (productId: string) => {
  return questionCollection.find({ productId }).sort({ createdAt: -1 }).toArray();
};

export const insertQuestion = async (data: Record<string, any>) => {
  return questionCollection.insertOne(data as any);
};

export const findQuestionById = async (id: string) => {
  return questionCollection.findOne({ _id: new ObjectId(id) });
};

export const updateQuestionReply = async (id: string, reply: string, repliedBy: string) => {
  return questionCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { reply, repliedBy, repliedAt: new Date() } }
  );
};

export const findMyQuestions = async (userEmail: string) => {
  return questionCollection.aggregate([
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
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    { $sort: { createdAt: -1 } },
  ]).toArray();
};

export const markAsSeen = async (id: string) => {
  return questionCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: { seen: true } }
  );
};

export const findProductById = async (id: string) => {
  return productCollection.findOne({ _id: new ObjectId(id) });
};
