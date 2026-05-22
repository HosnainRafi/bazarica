// ❌ এখানে 'use client' থাকবে না

import JustForYouClient from "./JustForYouClient";

async function getInitialProducts() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/just-for-you?limit=30`,
    {
      next: { revalidate: 60 }, // 🔥 ISR 60 sec
    }
  );

  const data = await res.json();

  return data.products.filter((p) => p.status === "approved");
}

export default async function JustForYouServer() {
  const initialProducts = await getInitialProducts();

  return <JustForYouClient initialProducts={initialProducts} />;
}