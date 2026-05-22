import { NextResponse } from "next/server";

const PAPERFLY_URL =
  "https://go-app.paperfly.com.bd/merchant/api/android/order/probable_charge.php";

export async function POST(req) {
  try {
    const body = await req.json();

    // Use merchant code with authentication - try both formats
    const username = process.env.NEXT_PUBLIC_PAPERFLY_USERNAME || "c173342";
    const password = process.env.NEXT_PUBLIC_PAPERFLY_PASSWORD || "4662";
    
    // Paperfly expects just the numeric part as merchant_code sometimes
    const merchantCode = process.env.PAPERFLY_MERCHANT_CODE || "73342";

    const payload = {
      merchant_code: merchantCode,
      username: username,
      password: password,
      ...body,
    };

    console.log(" Sending to Paperfly (payload):", payload);

    // Convert to form-urlencoded
    const formData = new URLSearchParams();
    Object.entries(payload).forEach(([key, value]) => {
      if (value === undefined) {
        return; // Skip undefined values
      }
      if (value === null) {
        formData.append(key, ""); // Convert null to empty string
      } else {
        formData.append(key, String(value));
      }
    });

    console.log("📋 Form Data String:", formData.toString());

    const res = await fetch(PAPERFLY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const text = await res.text();
    console.log("⬅ Raw Paperfly Response Status:", res.status);
    console.log("⬅ Raw Paperfly Response Text:", text);
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Failed to parse JSON:", e);
        data = { raw: text, parseError: e.message };
      }

      if (res.status === 400 && typeof text === "string" && text.toLowerCase().includes("merchant code")) {
        console.log(" Paperfly responded with merchant-code error — retrying with prefixed merchant_code");

        
        const origMerchant = process.env.PAPERFLY_MERCHANT_CODE || "73342";
        const prefixed = origMerchant.startsWith("C-1-") ? origMerchant : `C-1-${origMerchant}`;

        const retryPayload = {
          ...payload,
          merchant_code: prefixed,
        };

        const retryForm = new URLSearchParams();
        Object.entries(retryPayload).forEach(([key, value]) => {
          if (value === undefined) return;
          if (value === null) retryForm.append(key, "");
          else retryForm.append(key, String(value));
        });

        console.log("Retrying Form Data:", retryForm.toString());

        const retryRes = await fetch(PAPERFLY_URL, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: retryForm.toString(),
        });

        const retryText = await retryRes.text();
        console.log("⬅ Retry Paperfly Response Status:", retryRes.status);
        console.log("⬅ Retry Paperfly Response Text:", retryText);

        let retryData;
        try {
          retryData = JSON.parse(retryText);
        } catch (e) {
          retryData = { raw: retryText, parseError: e.message };
        }

        return NextResponse.json(retryData, { status: retryRes.status });
      }

      return NextResponse.json(data, {
        status: res.status,
      });
  } catch (error) {
    console.error("Paperfly proxy error:", error);

    return NextResponse.json(
      { message: "Failed to calculate delivery charge", error: error.message },
      { status: 500 }
    );
  }
}
