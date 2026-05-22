import { Collection } from "mongodb";
import client from "../../config/db.js";
import { ContactMessage } from "./contact.interface.js";

const db = client.db("Bazarica");
export const contactCollection: Collection<ContactMessage> =
  db.collection("contact-us");

export const insertContactMessage = async (data: Record<string, any>) => {
  return contactCollection.insertOne(data as any);
};

export const findAllContactMessages = async () => {
  return contactCollection.find().sort({ createdAt: -1 }).toArray();
};
