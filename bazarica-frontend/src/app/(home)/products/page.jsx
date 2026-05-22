// ✅ NO "use client" এখানে থাকবে না

import ProductContent from "./ProductContent";

export const revalidate = 60;
// 👆 প্রতি 60 সেকেন্ডে ISR regenerate হবে

async function getProducts(category, search) {
  const query = new URLSearchParams();

  if (category) {
    query.append("category", category);
  }

  if (search) {
    query.append("search", search);
  }

  if (!search) {
    // চাইলে random remove করতে পারো ISR এর জন্য stable result ভালো
    query.append("random", "true");
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/products?${query.toString()}`,
    {
      next: { revalidate: 60 }, // ISR
    },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const data = await res.json();

  return data.filter((p) => p.status === "approved");
}

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const category = params?.category || "";
  const search = typeof params?.search === "string" ? params.search.trim() : "";

  const products = await getProducts(category, search);

  return <ProductContent initialProducts={products} />;
}
