// app/api/pathao/locations/route.js
import { getPathaoToken } from '@/lib/pathao';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const id = searchParams.get('id');
    
    // ১. টোকেন নেওয়া
    const token = await getPathaoToken();
    const baseUrl = process.env.NEXT_PUBLIC_PATHAO_BASE_URL;
    let endpoint = '';

    // ২. এপিআই ইউআরএল সেট করা
    if (type === 'city') {
      endpoint = `${baseUrl}/aladdin/api/v1/city-list`;
    } else if (type === 'zone' && id) {
      endpoint = `${baseUrl}/aladdin/api/v1/cities/${id}/zone-list`;
    } else if (type === 'area' && id) {
      endpoint = `${baseUrl}/aladdin/api/v1/zones/${id}/area-list`;
    } else {
      return Response.json({ success: false, message: "Invalid parameters" }, { status: 400 });
    }

    // ৩. pathao api call with extra headers
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json' 
      }
    });

    const data = await res.json();

    // ৪. success check
    if (!res.ok) {
      return Response.json({ success: false, message: "Pathao API Error", error: data }, { status: res.status });
    }

    return Response.json(data);

  } catch (error) {
    // ৫. catch block for network error
    console.error("Pathao Location Route Error:", error);
    return Response.json({ success: false, message: "Internal Server Error" }, { status: 500 });
  }
}