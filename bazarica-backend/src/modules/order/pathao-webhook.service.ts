import { ObjectId } from "mongodb";
import client from "../../config/db.js";

const orderCollection = client.db("Bazarica").collection("all-orders");

export const handlePathaoEvent = async (data: any): Promise<void> => {
  try {
    const { event, merchant_order_id, consignment_id, updated_at } = data;

    let orderId: string | undefined;
    let vendorEmail: string | undefined;

    if (merchant_order_id?.includes("_")) {
      [orderId, vendorEmail] = merchant_order_id.split("_");
    }

    if (!orderId || !vendorEmail) {
      console.log("Invalid merchant_order_id:", merchant_order_id);
      return;
    }

    const cleanEvent = event.replace("order.", "").replace(/-/g, "_");

    let internalStatus: string | null = null;

    switch (cleanEvent) {
      case "pickup":
        internalStatus = "picked_up";
        break;
      case "assigned_for_pickup":
        internalStatus = "assigned_pickup";
        break;
      case "at_the_sorting_hub":
        internalStatus = "sorting_hub";
        break;
      case "in_transit":
        internalStatus = "in_transit";
        break;
      case "received_at_last_mile_hub":
        internalStatus = "last_mile";
        break;
      case "assigned_for_delivery":
        internalStatus = "assigned_delivery";
        break;
      case "delivered":
        internalStatus = "delivered";
        break;
      case "delivery_failed":
        internalStatus = "failed";
        break;
      case "return":
        internalStatus = "returned";
        break;
      default:
        console.log("Unhandled event:", event, cleanEvent);
        return;
    }

    const result = await orderCollection.updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          "shipments.$[elem].pathao.orderStatus": cleanEvent,
          "shipments.$[elem].pathao.rawEvent": event,
          "shipments.$[elem].pathao.consignmentId": consignment_id,
          "shipments.$[elem].updatedAt": new Date(updated_at || Date.now()),
        },
        $push: {
          "shipments.$[elem].pathao.history": {
            status: cleanEvent,
            raw: event,
            time: new Date(updated_at || Date.now()),
          },
        },
      } as any,
      { arrayFilters: [{ "elem.vendorEmail": vendorEmail }] },
    );

    if (result.modifiedCount === 0) {
      console.log("Shipment NOT UPDATED:", vendorEmail);
      return;
    }

    console.log(`Shipment UPDATED → ${vendorEmail} → ${cleanEvent}`);

    if (cleanEvent === "delivered") {
      await orderCollection.updateOne(
        { _id: new ObjectId(orderId) },
        {
          $set: {
            "shipments.$[elem].items.$[].payoutStatus": "pending_6_days",
            "shipments.$[elem].items.$[].deliveredAt": new Date(
              updated_at || Date.now(),
            ),
          },
        },
        { arrayFilters: [{ "elem.vendorEmail": vendorEmail }] },
      );
      console.log(`Payout initialized → ${vendorEmail}`);
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
  }
};
