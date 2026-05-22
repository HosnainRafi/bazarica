import { NextResponse } from 'next/server';
import { getPathaoToken } from '../../../lib/pathao';


export async function POST(req) {
  try {
    const { action, payload } = await req.json();
    
    // token get from lib file
    // since it is running on server, it will not cause CORS error
    const token = await getPathaoToken(); 

    if (!token) {
      return NextResponse.json({ error: "Unauthorized: Pathao Token not found" }, { status: 401 });
    }

    let endpoint = "";
    const baseUrl = process.env.NEXT_PUBLIC_PATHAO_BASE_URL;

    // action based endpoint selection
    switch (action) {
      case "createStore":
        endpoint = "/aladdin/api/v1/stores";
        break;
      case "createOrder":
        endpoint = "/aladdin/api/v1/orders";
        break;
      // future action will be added here
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.log("--- PATHAO ERROR START ---");
      console.dir(data, { depth: null }); // পুরো এরর অবজেক্টটি ডিটেইলসে দেখাবে
      console.log("--- PATHAO ERROR END ---");
    }

    // send response from pathao to frontend
    return NextResponse.json(data, { status: response.status });

  } catch (error) {
    console.error("Pathao API Proxy Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}