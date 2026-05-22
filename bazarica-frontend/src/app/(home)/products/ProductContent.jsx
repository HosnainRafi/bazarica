"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Slider } from "../../../Components/ui/slider";
import ProductCard from "./components/ProductCard";
import ProductCardSkeleton from "./components/ProductCardSkeleton";

import { useSession } from "next-auth/react";
import { useGetFavoritesQuery } from "../../../../redux/api/favoriteApi";

const TOP_CATEGORIES = [
  { label: "All", value: "" },
  { label: "Shoes", value: "shoes" },
  { label: "Clothes", value: "clothes" },
  { label: "Electronics", value: "electronics" },
  { label: "Womens Fashion", value: "Womens Fashion" },
  { label: "Mens Fashion", value: "Mens Fashion" },

  { label: "Watches", value: "Watches & Accessories" },
  { label: "Mobile Phones", value: "Mobile Phones & Accessories" },
  {
    label: "Poultry",
    value: [
      "Poultry Medicine",
      "Poultry Feed",
      "Poultry Equipment",
      "Poultry Supplements",
      "Poultry Farming Tools",
    ],
  },
  {
    label: "Health & Beauty",
    value: ["Skin & Haircare", "Makeup", "Mens Groomming"],
  },
  {
    label: "Jewellery",
    value: ["Gold & Diamond", "Silver & Artificial Jewellery"],
  },
  {
    label: "Books",
    value: [
      "Books & Novels",
      "Office & School Stationery",
      "Art & Craft Supplies",
    ],
  },
];

const TOP_SORTS = [
  { label: "Default", value: "" },
  { label: "Price: Low → High", value: "low-high" },
  { label: "Price: High → Low", value: "high-low" },
  { label: "Newest", value: "newest" },
];

export default function ProductContent({ initialProducts }) {
  const products = initialProducts || [];
  const [activeCat, setActiveCat] = useState("");
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [sortBy, setSortBy] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(!initialProducts);
  const catRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const searchParams = useSearchParams();
  const search = (searchParams.get("search") || "").toLowerCase();

  const { data: session } = useSession();
  const { data: favData } = useGetFavoritesQuery(
    { userEmail: session?.user?.email },
    { skip: !session?.user?.email },
  );

  const favoriteIds = new Set(
    favData?.favorites?.map((f) => f.productId.toString()) || [],
  );

  /* LOAD MORE */
  const INITIAL_LOAD = 36;
  const LOAD_MORE_COUNT = 18;
  const [visibleCount, setVisibleCount] = useState(INITIAL_LOAD);

  useEffect(() => {
    setVisibleCount(INITIAL_LOAD);
  }, [search, activeCat]);

  /* CATEGORY FROM URL */
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category");
    if (categoryFromUrl) {
      setActiveCat(categoryFromUrl);
    } else {
      setActiveCat("");
    }
  }, [searchParams]);

  /* CATEGORY SCROLL LOGIC */
  const checkScroll = () => {
    const el = catRef.current;
    if (!el) return;

    // সামান্য মার্জিন (5px) রাখা হয়েছে নিখুঁত চেকিংয়ের জন্য
    const isAtStart = el.scrollLeft <= 5;
    const isAtEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 5;

    setCanPrev(!isAtStart);
    setCanNext(!isAtEnd);
  };

  const scrollCat = (dir) => {
    const el = catRef.current;
    if (!el) return;

    // কন্টেইনারের অর্ধেকের বেশি অংশ একবারে স্ক্রল হবে
    const scrollAmount = el.clientWidth * 0.8;

    el.scrollBy({
      left: dir === "next" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  // স্ক্রিন রিসাইজ হলেও যাতে বাটন চেক হয়
  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [products]); // products লোড হওয়ার পর চেক হবে

  /* FILTER + SORT */
  let filtered = products.filter(
    (p) => p.price >= priceRange[0] && p.price <= priceRange[1],
  );

  if (activeCat) {
    filtered = filtered.filter((p) => {
      const productCategory = (p.category || "").toLowerCase();

      if (Array.isArray(activeCat)) {
        return activeCat.some((cat) => productCategory === cat.toLowerCase());
      }

      return productCategory === activeCat.toLowerCase();
    });
  }

  if (sortBy === "low-high") filtered.sort((a, b) => a.price - b.price);
  else if (sortBy === "high-low") filtered.sort((a, b) => b.price - a.price);
  else if (sortBy === "newest")
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const visibleProducts = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="min-h-screen pb-16 max-w-[1370px] mx-auto">
      {/* 1. MOBILE ONLY: STICKY FILTER & CATEGORY BAR */}
      <div className="lg:hidden sticky top-0  bg-white/90 backdrop-blur-md border-b border-slate-100 px-3 py-3 flex items-center gap-2">
        <button
          onClick={() => setFilterOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl shadow-lg active:scale-95 transition-transform"
        >
          <SlidersHorizontal size={16} />
          <span className="text-xs font-bold">Filter</span>
        </button>
        <div className="w-px h-6 bg-slate-200 mx-1" />
        <div className="flex-1 overflow-x-auto no-scrollbar flex gap-2">
          {TOP_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCat(cat.value)}
              className={`px-4 py-1.5 rounded-full whitespace-nowrap text-xs font-bold border transition-all ${
                activeCat === cat.value
                  ? "bg-[#FF4647] text-white border-[#FF4647] shadow-sm"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* FILTER + CATEGORY BAR for Desktop */}
      <div className="pt-6 pb-4 px-2 max-w-6xl w-full items-center gap-9 mx-auto hidden lg:flex">
        {/* FILTER BUTTON */}

        <div className="relative inline-block text-left">
          {/* Filter Toggle Button */}
          <button
            onClick={() => setFilterOpen((p) => !p)}
            className={`group flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-300 ${
              filterOpen
                ? "border-primary bg-primary/5 text-primary shadow-sm"
                : "border-primary/40 bg-white text-primary hover:border-primary hover:text-primary shadow-sm hover:shadow-md"
            }`}
          >
            <SlidersHorizontal
              size={18}
              className={`transition-transform duration-300 ${filterOpen ? "rotate-180" : ""}`}
            />
            <span className="font-medium text-sm">Filters</span>
            <ChevronDown
              size={16}
              className={`ml-1 opacity-70 transition-transform ${filterOpen ? "rotate-180" : ""}`}
            />
          </button>

          <AnimatePresence>
            {filterOpen && (
              <>
                {/* Backdrop for closing on click outside (Optional but recommended) */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setFilterOpen(false)}
                />

                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute left-0 mt-2 w-70 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-sm z-30 overflow-hidden"
                >
                  <div className="p-5 space-y-2">
                    {/* Price Range Section */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                          Price Range
                        </h3>
                        <span className="text-[10px] px-2 py-1 bg-slate-100 rounded-full font-bold text-slate-500">
                          BDT
                        </span>
                      </div>

                      <Slider
                        min={0}
                        max={200000}
                        step={100}
                        value={priceRange}
                        onValueChange={setPriceRange}
                        className="my-1"
                      />

                      <div className="flex items-center gap-3">
                        <div className="flex-1 p-2 bg-slate-50 border border-slate-100 rounded-lg text-center">
                          <p className="text-[10px] text-slate-400 uppercase">
                            Min
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            <span className="font-extrabold text-[12px]">
                              ৳
                            </span>{" "}
                            {priceRange[0].toLocaleString()}
                          </p>
                        </div>
                        <div className="h-px w-3 bg-slate-300" />
                        <div className="flex-1 p-2 bg-slate-50 border border-slate-100 rounded-lg text-center">
                          <p className="text-[10px] text-slate-400 uppercase">
                            Max
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            <span className="font-extrabold text-[12px]">
                              ৳
                            </span>{" "}
                            {priceRange[1].toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

                    {/* Sort By Section */}
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
                        Sort Results
                      </h3>
                      <div className="space-y-1">
                        {TOP_SORTS.map((s) => {
                          const isActive = sortBy === s.value;
                          return (
                            <button
                              key={s.value}
                              onClick={() => {
                                setSortBy(s.value);
                                // setFilterOpen(false); // প্রিমিয়াম ইউআইতে ইউজার সব সিলেক্ট করে শেষে বন্ধ করতে পছন্দ করে
                              }}
                              className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-sm transition-all ${
                                isActive
                                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                                  : "hover:bg-slate-50 text-slate-600"
                              }`}
                            >
                              <span className={isActive ? "font-medium" : ""}>
                                {s.label}
                              </span>
                              {isActive && <Check size={16} strokeWidth={3} />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                    <button
                      onClick={() => {
                        setPriceRange([0, 200000]);
                        setSortBy("");
                      }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      <RotateCcw size={14} />
                      Reset All
                    </button>
                    <button
                      onClick={() => setFilterOpen(false)}
                      className="flex-[1.5] py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-transform active:scale-95 shadow-md"
                    >
                      Apply Filters
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* CATEGORY SCROLL FOR DESKTOP */}
        <div className="relative flex-1 min-w-0 flex items-center group">
          {/* Prev Button */}
          <button
            onClick={() => scrollCat("prev")}
            className={`absolute -left-7 z-20 p-1 bg-white border border-primary/60 rounded-full shadow-lg transition-all hover:bg-primary/10 active:scale-90 ${
              !canPrev ? "opacity-0 invisible" : "opacity-100 visible"
            }`}
          >
            <ChevronLeft size={18} className="text-primary" />
          </button>

          {/* Scroll Container */}
          <div
            ref={catRef}
            onScroll={checkScroll}
            className="flex gap-3 overflow-x-auto scroll-smooth no-scrollbar snap-x snap-mandatory px-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {TOP_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCat(cat.value)}
                className={` min-w-[calc(100%/6.5)-6px)] px-3  py-2.5 rounded-full whitespace-nowrap text-sm font-semibold border transition-all duration-300 ${
                  activeCat === cat.value
                    ? "bg-[#FF4647] text-white border-[#FF4647] shadow-md shadow-red-100"
                    : "bg-white text-slate-700 border-slate-200 hover:border-primary hover:text-primary"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={() => scrollCat("next")}
            className={`absolute -right-0 z-20 p-1 bg-white border border-primary/60 rounded-full shadow-lg transition-all hover:bg-primary/10 active:scale-90 ${
              !canNext ? "opacity-0 invisible" : "opacity-100 visible"
            }`}
          >
            <ChevronRight size={18} className="text-primary" />
          </button>
        </div>
      </div>

      {/* 3. MOBILE ONLY: BOTTOM SHEET FILTER DRAWER */}
      <div className="lg:hidden">
        <AnimatePresence>
          {filterOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFilterOpen(false)}
                className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-[1px]"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[32px] z-[70] shadow-2xl flex flex-col max-h-[70vh]"
              >
                <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-3 mb-2" />
                <div className="flex justify-between items-center px-6  border-b border-slate-50">
                  <h2 className="text-lg font-bold">Filter & Sort</h2>
                  <button
                    onClick={() => setFilterOpen(false)}
                    className="p-2 bg-slate-100 rounded-full"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="overflow-y-auto flex-1 px-6 pt-6 pb-2 space-y-3">
                  {/* Price Range Mobile */}
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
                      Price Range
                    </h3>
                    <Slider
                      min={0}
                      max={200000}
                      step={100}
                      value={priceRange}
                      onValueChange={setPriceRange}
                      className="mb-5"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">
                          Min
                        </span>
                        <span className="font-bold text-slate-700 text-sm">
                          <span className="font-extrabold text-[12px]">৳</span>
                          {priceRange[0].toLocaleString()}
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">
                          Max
                        </span>
                        <span className="font-bold text-slate-700 text-sm">
                          <span className="font-extrabold text-[12px]">৳</span>
                          {priceRange[1].toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sort By Mobile */}
                  <div className="">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-2">
                      Sort Results
                    </h3>
                    <div className="grid grid-cols-1 gap-2">
                      {TOP_SORTS.map((s) => {
                        const isActive = sortBy === s.value;
                        return (
                          <button
                            key={s.value}
                            onClick={() => setSortBy(s.value)}
                            className={`w-full flex items-center justify-between px-5 py-3 rounded-2xl text-sm font-bold transition-all ${
                              isActive
                                ? "bg-primary text-white shadow-lg shadow-red-200"
                                : "bg-slate-50 text-slate-600"
                            }`}
                          >
                            {s.label}
                            {isActive && <Check size={18} strokeWidth={3} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Mobile Action Buttons */}
                <div className="px-6 pt-5 pb-18 border-t border-slate-100 bg-white flex gap-3">
                  <button
                    onClick={() => {
                      setPriceRange([0, 200000]);
                      setSortBy("");
                    }}
                    className="flex-1 py-3 text-sm font-bold text-slate-400 flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={16} /> Reset
                  </button>
                  <button
                    onClick={() => setFilterOpen(false)}
                    className="flex-[2] py-3 bg-primary text-white rounded-2xl text-sm font-bold shadow-xl shadow-red-100 active:scale-95 transition-transform"
                  >
                    Apply Results
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* PRODUCTS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 px-2 md:px-4">
        {loading ? (
          Array.from({ length: 18 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))
        ) : visibleProducts.length ? (
          visibleProducts.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              isFavorite={favoriteIds.has(p._id)}
            />
          ))
        ) : (
          <p className="col-span-full text-center py-10 text-gray-500">
            No products found
          </p>
        )}
      </div>

      {/* LOAD MORE */}
      {hasMore && (
        <div className="flex justify-center mt-5 mb-4 md:mt-10 md:mb-0">
          <button
            onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_COUNT)}
            className="px-8 py-2.5 bg-[#FF4647] text-white rounded-full font-semibold hover:scale-105 transition"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
