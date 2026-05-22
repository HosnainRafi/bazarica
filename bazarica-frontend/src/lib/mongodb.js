// lib/mongodb.js

import { MongoClient } from "mongodb";


const uri = process.env.MONGODB_URI;
const options = {};

if (!uri) throw new Error("Please add MONGODB_URI to .env.local");

let clientPromise;

function createClientPromise() {
  const c = new MongoClient(uri, options);
  const p = c.connect();
  // Reset cached promise if connection fails so the next request retries
  p.catch(() => {
    if (global._mongoClientPromise === p) {
      global._mongoClientPromise = null;
    }
  });
  return p;
}

if (process.env.NODE_ENV === "development") {
  // global ensures a single connection during HMR (dev)
  if (!global._mongoClientPromise) {
    global._mongoClientPromise = createClientPromise();
  }
  clientPromise = global._mongoClientPromise;
} else {
  clientPromise = createClientPromise();
}

export default clientPromise;
