import ComboOfferClient from "./ComboOfferClient";

export const revalidate = 60;

async function getComboOffers() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/combos?limit=10`,
    {
      next: { revalidate: 60 },
    },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch combo offers");
  }

  return res.json();
}

export default async function ComboOfferSection() {
  const combos = await getComboOffers();
  return <ComboOfferClient initialCombos={combos || []} />;
}
