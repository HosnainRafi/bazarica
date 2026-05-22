// lib/pathao.js
// ------------its a token and refresh token file for pathao ------

let cachedToken = null;
let tokenExpiry = 0;

export async function getPathaoToken() {
  const currentTime = Math.floor(Date.now() / 1000);

  // যদি টোকেন অলরেডি থাকে এবং মেয়াদ থাকে, তবে সেটিই রিটার্ন করবে
  if (cachedToken && currentTime < tokenExpiry) {
    return cachedToken;
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_PATHAO_BASE_URL}/aladdin/api/v1/issue-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.NEXT_PUBLIC_PATHAO_CLIENT_ID,
      client_secret: process.env.NEXT_PUBLIC_PATHAO_CLIENT_SECRET,
      username: process.env.NEXT_PUBLIC_PATHAO_USERNAME,
      password: process.env.NEXT_PUBLIC_PATHAO_PASSWORD,
      grant_type: "password"
    }),
  });

  const data = await response.json();
  
  if (data.access_token) {
    cachedToken = data.access_token;
    tokenExpiry = currentTime + data.expires_in - 300; // ৫ মিনিট বাফার
    return cachedToken;
  }
  
  throw new Error("Pathao Token Authorization Failed");
}