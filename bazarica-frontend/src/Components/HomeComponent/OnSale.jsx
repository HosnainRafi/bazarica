import FlashSaleClient from "./OnSaleClient";

export const revalidate = 60; // ISR every 60 seconds

async function getFlashSaleProducts() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/on-sale?limit=50`,
    {
      next: { revalidate: 60 },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch flash sale products");
  }

  const data = await res.json();
  const now = new Date();

  // ✅ Filter + Sort same logic
  const flash = (data || [])
    .filter(
      (p) =>
        p.status === "flashSale" &&
        p?.flashSale?.endAt &&
        new Date(p.flashSale.endAt) > now
    )
    .sort(
      (a, b) =>
        new Date(a.flashSale.endAt) - new Date(b.flashSale.endAt)
    );

  return flash.slice(0, 10);
}

export default async function FlashSaleSection() {
  const products = await getFlashSaleProducts();

  return <FlashSaleClient initialProducts={products} />;
}
