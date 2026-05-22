import SuperOfferClient from "./SuperOfferClient";

export const revalidate = 60; // ISR every 60 seconds

async function getSuperOffers() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/on-sale?limit=200`,
    {
      next: { revalidate: 60 },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch super offers");
  }

  const data = await res.json();
  const now = new Date();

  // ✅ Remove expired + sort by lowest remaining time
  const validSorted = (data || [])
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

  return validSorted;
}

export default async function Page() {
  const products = await getSuperOffers();

  return <SuperOfferClient initialProducts={products} />;
}