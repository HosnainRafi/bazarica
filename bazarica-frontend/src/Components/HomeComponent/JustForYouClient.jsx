'use client';

import ProductCard from '@/app/(home)/products/components/ProductCard';
import axios from 'axios';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import ProductCardSkeleton from '../../app/(home)/products/components/ProductCardSkeleton';
import { useGetFavoritesQuery } from "../../../redux/api/favoriteApi";
import { showSuccessToast } from "../ui/toast";
import { ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';

const categoryOptions = [
  "Mobile Phones & Accessories",
  "Laptops & Accessories",
  "Audio & Wearables",
  "TV & Home Entertainment",
  "Smart Home Devices",
  "Womens Fashion",
  "Mens Fashion",
  "Shoes & Bags",
  "Watches & Accessories",
  "Furniture",
  "Kitchen & Dining",
  "Home Décor & Lighting",
  "Bedding & Storage",
  "Skincare & Haircare",
  "Makeup & Fragrance",
  "Mens Grooming",
  "Health & Fitness Products",
  "Baby Clothing & Accessories",
  "Toys & Educational Games",
  "Diapers & Baby Care",
  "Food Staples",
  "Snacks & Beverages",
  "Cleaning & Household Supplies",
  "Pet Food & Supplies",
  "Car & Bike Accessories",
  "Tools & Maintenance",
  "Safety Gear",
  "Books & Novels",
  "Office & School Stationery",
  "Art & Craft Supplies",
  "Gold & Diamond",
  "Silver & Artificial Jewellery",
  "Poultry Medicine",
  "Poultry Feed",
  "Poultry Equipment",
  "Poultry Supplements",
  "Poultry Farming Tools",
];

// const flatCategories = allCategories.flatMap(cat => [cat.title, ...(cat.subcategories || [])]);
const mainCategories = categoryOptions;

const JustForYouClient = ({ initialProducts }) => {

  const [products, setProducts] = useState(initialProducts || []);
  const [skip, setSkip] = useState(18);
  const [loading, setLoading] = useState(false);
  const [clickCount, setClickCount] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const increments = [18, 6, 6];

  const router = useRouter();
  const { data: session } = useSession();
  const scrollRef = useRef(null);

  const { data: favData } = useGetFavoritesQuery(
    { userEmail: session?.user?.email },
    { skip: !session?.user?.email }
  );

  const favoriteIds = new Set(
    favData?.favorites?.map((f) => f.productId.toString()) || []
  );

  const scroll = (direction) => {
  if (scrollRef.current) {
    const { scrollLeft } = scrollRef.current;
    const scrollTo = direction === 'left'
      ? scrollLeft - 300
      : scrollLeft + 300;

    scrollRef.current.scrollTo({
      left: scrollTo,
      behavior: 'smooth'
    });
  }
};

  const handleCategoryClick = async (cat) => {
  if (cat === selectedCategory) return;

  setSelectedCategory(cat);
  setProducts([]);
  setSkip(0);
  setClickCount(0);

  if (cat === "All") {
    setProducts(initialProducts);
    setSkip(18);
    setClickCount(1);
    return;
  }

  setLoading(true);

  try {
    const res = await axios.get(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/products`,
      {
        params: {
          category: cat, // ✅ direct match
          limit: 30,
          status: "approved",
        },
      }
    );

    setProducts(res.data.products || res.data);
    setSkip(12);
  } catch (err) {
    console.error("Error fetching category products:", err);
  } finally {
    setLoading(false);
  }
};
  const handleLoadMore = () => {
    if (clickCount >= increments.length) {
      router.push("/products");
      return;
    }

    setSkip((prev) => prev + increments[clickCount]);
    setClickCount((prev) => prev + 1);
  };

  return (
    <section className="mt-5 px-2 md:px-4 lg:px-5 pb-18 md:pb-5">
      <div className="text-center">

        <h2 className="text-2xl md:text-3xl font-bold mb-5">
          Daily Discover
        </h2>

      
        {/* Categories Section */}


   <div className="max-w-7xl mx-auto mb-3 md:mb-8 md:px-2">
    <div className="flex items-center bg-white p-1.5 rounded-2xl border border-red-100 shadow-sm overflow-hidden">

    {/* 1️⃣ Left Fixed Side: All Button */}
    <div className="relative z-30 px-2 border-r border-gray-200">
      <button
        onClick={() => handleCategoryClick("All")}
        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300
          ${selectedCategory === "All"
            ? "bg-black text-white shadow-lg scale-105"
            : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-100"
          }`}
      >
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
        All
      </button>
    </div>

    {/* 2️⃣ Scrollable Category Area */}
    <div className="relative flex-1 overflow-hidden group">

      {/* Left Scroll Button */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex w-7 h-7 items-center justify-center bg-white/90 backdrop-blur-md rounded-full shadow-sm border border-primary text-primary opacity-0 group-hover:opacity-100 transition-all duration-300"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Categories Container */}
      <div
        ref={scrollRef}
        className="flex gap-0 items-center overflow-x-auto scrollbar-hide py-1 px-3 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {mainCategories.map((cat, idx) => (
          <button
            key={idx}
            onClick={() => handleCategoryClick(cat)}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all duration-300 whitespace-nowrap border-b-2
              ${selectedCategory === cat
                ? "border-primary text-primary bg-primary/5"
                : "border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100/50"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Right Scroll Button */}
      <button
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex w-7 h-7 items-center justify-center bg-white/90 backdrop-blur-md rounded-full shadow-sm border border-primary text-primary opacity-0 group-hover:opacity-100 transition-all duration-300"
      >
        <ChevronRight size={16} />
      </button>

      {/* Right Fade Effect */}
      <div className="absolute right-0 top-0 h-full w-12 bg-gradient-to-l from-gray-50/50 to-transparent pointer-events-none" />
      </div>
    </div>
  </div>

        {/* PRODUCT GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 min-h-[300px]">

          {loading && products.length === 0 ? (
            Array.from({ length: 12 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))
          ) : products.length > 0 ? (
            products.slice(0, skip).map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isFavorite={favoriteIds.has(product._id.toString())}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-10">
              <PackageOpen size={40} className="mx-auto text-gray-300" />
              <p className="text-gray-500 mt-3">
                No Products Found
              </p>
            </div>
          )}
        </div>

        {/* LOAD MORE */}
        {!loading && products.length > 0 && (
          <div className="mt-4 md:mt-7">
            <button
              onClick={handleLoadMore}
              className="px-7 py-2 bg-primary text-white rounded-lg"
            >
              {clickCount >= increments.length
                ? "View All Products"
                : "Load More"}
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

export default JustForYouClient;