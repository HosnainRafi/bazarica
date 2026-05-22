import clientPromise from "../../../lib/mongodb";

export async function POST(req) {
  try {
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get("secret");

    if (secret !== process.env.REDX_WEBHOOK_SECRET) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const body = await req.json();
    const { tracking_number, status, message_en, message_bn, timestamp } = body;

    if (!tracking_number) {
      return new Response(JSON.stringify({ error: "Missing tracking_number" }), { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("Bazarica");
    const orders = db.collection("all-orders");

    const msg = (message_en || "").toLowerCase();
    const isDelivered =
      msg.includes("delivered") ||
      msg.includes("cash-received") ||
      msg.includes("payment-sent");

    //  Proper updateDoc 
    const updateDoc = {
      $set: {
        "items.$[elem].deliveryStatus": status,
        "items.$[elem].updatedAt": new Date(),
      },
      $push: {
        statusHistory: {
          $each: [
            {
              status,
              message_en,
              message_bn,
              time: timestamp || new Date(),
            },
          ],
          $position: 0,
        },
      },
    };

    //  Delivered হলে payout logic item-level এ
    if (isDelivered) {
      updateDoc.$set["items.$[elem].payoutStatus"] = "pending_6_days";
      updateDoc.$set["items.$[elem].deliveredAt"] = new Date();
    }

    const result = await orders.updateOne(
      {
        "items.trackingId": tracking_number,
        "items.payoutStatus": { $ne: "paid_to_wallet" },
      },
      updateDoc,
      {
        arrayFilters: [{ "elem.trackingId": tracking_number }],
      }
    );

    if (result.matchedCount === 0) {
      console.error(`Order not found for trackingId: ${tracking_number}`);
      return new Response(JSON.stringify({ error: "Order not found" }), { status: 404 });
    }

    return new Response(JSON.stringify({ ok: true, message: "Webhook processed" }), { status: 200 });

  } catch (err) {
    console.error("RedX Webhook Error:", err.message);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}