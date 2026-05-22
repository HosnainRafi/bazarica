import { NextResponse } from "next/server";

const PAPERFLY_NEWORDER_URL = "https://api.paperfly.com.bd/NewOrderUpload";

export async function POST(req) {
  try {
    const body = await req.json();

    const username = process.env.NEXT_PUBLIC_PAPERFLY_USERNAME || process.env.PAPERFLY_USERNAME || "c173342";
    const password = process.env.NEXT_PUBLIC_PAPERFLY_PASSWORD || process.env.PAPERFLY_PASSWORD || "4662";
    const origMerchant = process.env.PAPERFLY_MERCHANT_CODE || "73342";
    const merchantCode = origMerchant.startsWith("C-1-") ? origMerchant : `C-1-${origMerchant}`;
    const paperflyKey = process.env.PAPERFLY_KEY || process.env.NEXT_PUBLIC_PAPERFLY_KEY;

    // Build payload: include both camelCase and snake_case variants where sensible
    const payload = {
      merchantCode: merchantCode,
      merchant_code: merchantCode,
      username,
      password,
      ...body,
    };

    // Convert to form-urlencoded
    const form = new URLSearchParams();
    Object.entries(payload).forEach(([k, v]) => {
      if (v === undefined) return;
      form.append(k, v === null ? "" : String(v));
    });

    const headers = {
      "Content-Type": "application/x-www-form-urlencoded",
    };

    if (paperflyKey) headers["Paperflykey"] = paperflyKey;

    // Add Basic Auth header as well
    try {
      const basic = Buffer.from(`${username}:${password}`).toString("base64");
      headers["Authorization"] = `Basic ${basic}`;
    } catch (e) {
      // Buffer might not be available in some runtimes; skip if so
    }

    console.log("Paperfly proxy payload:", payload);
    const res = await fetch(PAPERFLY_NEWORDER_URL, {
      method: "POST",
      headers,
      body: form.toString(),
    });

    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { raw: text, parseError: e.message };
    }

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("Paperfly NewOrder proxy error:", error);
    return NextResponse.json({ message: "Paperfly new order failed", error: error.message }, { status: 500 });
  }
}
