import ShopClient from "./ShopPageClient";

export const revalidate = 60;

async function getVendorsAndProducts() {
  try {
    const [vendorsRes, productsRes] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/vendors`, {
        cache: "force-cache",
      }),

      fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/products`, {
        cache: "force-cache",
      }),
    ]);

    if (!vendorsRes.ok || !productsRes.ok) {
      throw new Error("Failed to fetch data");
    }

    const vendors = await vendorsRes.json();
    const products = await productsRes.json();

    return { vendors, products };
  } catch (error) {
    console.log("Shop Fetch Error:", error);

    return {
      vendors: [],
      products: [],
    };
  }
}

export default async function ShopPage() {
  const data = await getVendorsAndProducts();

  return <ShopClient {...data} />;
}