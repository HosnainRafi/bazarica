import { Collection, ObjectId } from "mongodb";
import client from "../../config/db.js";
import { VendorNotification } from "./notification.interface.js";

const db = client.db("Bazarica");

export const notificationCollection: Collection<VendorNotification> =
  db.collection("vendor-notifications");

export const insertVendorNotification = async (data: VendorNotification) => {
  return notificationCollection.insertOne(data);
};

export const findVendorNotificationsByVendorId = async (
  vendorId: string,
  limit?: number,
) => {
  const cursor = notificationCollection
    .find({ vendorId })
    .sort({ createdAt: -1 });

  if (limit && Number.isFinite(limit) && limit > 0) {
    cursor.limit(limit);
  }

  return cursor.toArray();
};

export const countUnreadVendorNotifications = async (vendorId: string) => {
  return notificationCollection.countDocuments({ vendorId, seen: false });
};

export const markNotificationSeen = async (id: string, vendorId: string) => {
  return notificationCollection.updateOne(
    { _id: new ObjectId(id), vendorId },
    { $set: { seen: true } },
  );
};

export const markAllVendorNotificationsSeen = async (vendorId: string) => {
  return notificationCollection.updateMany(
    { vendorId, seen: false },
    { $set: { seen: true } },
  );
};
