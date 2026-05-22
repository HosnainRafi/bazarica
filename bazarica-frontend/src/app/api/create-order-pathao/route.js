// app/api/pathao/create-order/route.js
import { getPathaoToken } from '@/lib/pathao';


export async function POST(request) {
  try { 
    const body = await request.json();
    //1. Required fields check 
    const requiredFields = [
      "store_id",
      "merchant_order_id",
      "recipient_name",
      "recipient_phone",
      "recipient_address",
      "recipient_city",
      "recipient_zone",
      "recipient_area",
      "item_quantity",
      "item_weight",
      "item_description",
      "amount_to_collect",
    ];

    for (const field of requiredFields) {
      if (!body[field]) {
        return Response.json(
          { success: false, message: `${field} is required` },
          { status: 400 }
        );
      }
    }

    // 2. Token
    const token = await getPathaoToken();
    const baseUrl = process.env.NEXT_PUBLIC_PATHAO_BASE_URL;

    const endpoint = `${baseUrl}/aladdin/api/v1/orders`;

    //  3. SAFE payload (whitelist) 
    const payload = {
      store_id: body.store_id,
      merchant_order_id: body.merchant_order_id,
      recipient_name: body.recipient_name,
      recipient_phone: body.recipient_phone,
      recipient_address: body.recipient_address,

      recipient_city: Number(body.recipient_city),
      recipient_zone: Number(body.recipient_zone),
      recipient_area: Number(body.recipient_area),

      delivery_type: body.delivery_type || 48,
      item_type: 2,

      special_instruction: body.special_instruction || "Handle with care",

      item_quantity: Number(body.item_quantity),
      item_weight: Number(body.item_weight),

      item_description: body.item_description,

      amount_to_collect: Number(body.amount_to_collect),
    };

    console.log(" Final Pathao Payload:", payload);

    //  4. API Call
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    //  5. RESPONSE LOG (as you asked )
    console.log(" Pathao Response:", data);

    //  6. Error handling
    if (!res.ok) {
      return Response.json(
        {
          success: false,
          message: "Pathao Order Create Failed",
          error: data,
        },
        { status: res.status }
      );
    }

    //  7. Success
    return Response.json({
      success: true,
      data,
    });

  } catch (error) {
    console.error(" Pathao Route Error:", error);

    return Response.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}