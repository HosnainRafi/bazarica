"use client";

import { Suspense } from "react";
import axios from "axios";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShoppingBag } from "lucide-react";

import { Slider } from "../../../../Components/ui/slider";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import ProductCard from "../components/ProductCard";
import { motion } from "framer-motion";
import AllCategory from "@/Components/Common/AllCategory";

function ProductContent() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [sortBy, setSortBy] = useState("");

  const [fadeIn, setFadeIn] = useState(false);
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  // Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/products${category ? `?category=${category}` : ""}`;
        const res = await axios.get(url);
        setProducts(res.data);
        setTimeout(() => setFadeIn(true), 150);
      } catch (err) {
        console.error("Error loading products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category]);

  // Approved Products
  const approvedProducts = products.filter((p) => p.status === "approved");

  // Search & Price Filter
  const filteredProducts = approvedProducts
    .filter(
      (product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "low-high") return a.price - b.price;
    if (sortBy === "high-low") return b.price - a.price;
    if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    return 0;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="animate-spin w-14 h-14 border-4 border-orange-400 rounded-full border-t-transparent"></div>
        <p className="mt-4 text-lg font-semibold text-orange-600">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">

      {/* Header */}
      <div className="bg-white py-5 border-b border-gray-200">
        <div className="px-4 flex items-center gap-4">
          <ShoppingBag className="w-10 h-10 text-orange-500" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">All Products</h1>
            <p className="text-gray-500 text-xs md:text-sm">
              Discover amazing deals on {approvedProducts.length}+ products
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Buttons */}
      <div className="lg:hidden flex justify-between px-4 mt-4">
        <Drawer>
          <DrawerTrigger className="px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold">
            Categories
          </DrawerTrigger>
          <DrawerContent className="p-6 max-h-[85vh] overflow-y-auto">
            <AllCategory mobile={true} />
          </DrawerContent>
        </Drawer>

        <Drawer>
          <DrawerTrigger className="px-4 py-2 bg-gray-900 text-white rounded-lg font-semibold">
            Filters
          </DrawerTrigger>
          <DrawerContent className="p-6 space-y-8">

            {/* Price Range */}
            <div>
              <h3 className="font-bold mb-3">Price Range</h3>
              <Slider
                min={0}
                max={200000}
                defaultValue={[0, 200000]}
                value={priceRange}
                onValueChange={setPriceRange}
              />
              <p className="mt-2 text-sm text-gray-600">
                From {priceRange[0]} — To {priceRange[1]}
              </p>
            </div>

            {/* Sort By */}
            <div>
              <h3 className="font-bold mb-3">Sort By</h3>
              <select
                className="w-full p-3 border rounded-lg"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="">Default</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>

          </DrawerContent>
        </Drawer>
      </div>

      {/* Desktop + Products */}
      <div className="px-4 pt-6 pb-10 grid grid-cols-1 lg:grid-cols-4 gap-3">

        {/* Desktop Sidebar */}
        <div className="hidden lg:block bg-white border border-gray-200 rounded-md px-5 pt-6 pb-20 h-fit sticky top-4">

          <h2 className="text-xl font-bold text-gray-900 mb-4">Categories</h2>
          <AllCategory desktop={true} />

          {/* Price Range */}
          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Price Range</h2>
          <Slider min={0} max={200000} value={priceRange} onValueChange={setPriceRange} />
          <p className="mt-2 text-sm text-gray-600">
            From {priceRange[0]} — To {priceRange[1]}
          </p>

          {/* Sort */}
          <h2 className="text-xl font-bold text-gray-900 mt-8 mb-4">Sort By</h2>
          <select
            className="w-full p-3 border rounded-lg"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="">Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {/* Products Grid */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: fadeIn ? 1 : 0, y: fadeIn ? 0 : 30 }}
          transition={{ duration: 0.5 }}
        >
          {sortedProducts.length === 0 ? (
            <div className="text-center py-20 bg-white border rounded-xl shadow-sm">
              <h3 className="text-3xl font-bold text-gray-700">No products found</h3>
              <p className="text-gray-500 mt-2">Try searching with different keywords.</p>
            </div>
          ) : (
            <motion.div
              className="grid gap-3 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.08 } },
              }}
              initial="hidden"
              animate="show"
            >
              {sortedProducts.map((product) => (
                <motion.div
                  key={product._id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    show: { opacity: 1, y: 0 },
                  }}
                >
                  <ProductCard product={product} viewMode="grid" />
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// Export the component so it can be imported from other modules
export default ProductContent;
export { ProductContent };
