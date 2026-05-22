import dotenv from "dotenv";
import { MongoClient, ServerApiVersion } from "mongodb";
dotenv.config();

const uri = process.env.MONGODB_URI!;

const client = new MongoClient(uri, {
  serverApi: ServerApiVersion.v1,
});

export default client;
