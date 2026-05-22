import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(req) {
  // ১. URL থেকে কোয়েরি প্যারামিটারগুলো বের করা
  const { searchParams } = new URL(req.url);
  
  const delivery_area_id = searchParams.get("delivery_area_id");
  const pickup_area_id = searchParams.get("pickup_area_id");
  const cash_collection_amount = searchParams.get("cash_collection_amount");
  const weight = searchParams.get("weight");

  // ২. ভ্যালিডেশন (নিশ্চিত করা যে প্রয়োজনীয় ডাটা আছে)
  if (!delivery_area_id || !pickup_area_id) {
    return NextResponse.json(
      { error: "Missing delivery_area_id or pickup_area_id" }, 
      { status: 400 }
    );
  }

  try {
    // ৩. RedX API কল করা
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_CURIOR_URL}/charge/charge_calculator`,
      {
        params: {
          delivery_area_id: Number(delivery_area_id),
          pickup_area_id: Number(pickup_area_id),
          cash_collection_amount: Number(cash_collection_amount) || 0,
          weight: Number(weight) || 200,
        },
        headers: {
         
          "API-ACCESS-TOKEN": `Bearer ${process.env.NEXT_PUBLIC_REDX_JWT_SECRET}`,
        },
      }
    );
   console.log("RedX Charge Calc Response:", response.data);
    return NextResponse.json(response.data);
   

  } catch (error) {
   
    console.error("RedX Charge Calc Error:", error.response?.data || error.message);
    
    return NextResponse.json(
      { 
        message: "Failed to fetch charge from RedX", 
        details: error.response?.data 
      }, 
      { status: error.response?.status || 500 }
    );
  }
}