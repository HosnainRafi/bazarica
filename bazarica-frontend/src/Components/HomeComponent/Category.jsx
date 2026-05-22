"use client";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Ei nam-gulo apnar Backend "categoryOptions" er sathe 100% match kora hoyeche
const categories = [
  { name: "Mobile Phones & Accessories", image: "/category/Mobile-Accessories.png" },
  { name: "Watches & Accessories", image: "/category/watch.png" },
  { name: "Skincare & Haircare", image: "/category/health-beauty-1.png" },
  { name: "Baby Clothing & Accessories", image: "/category/baby-toys.png" },
  { name: "Pet Food & Supplies", image: "/category/pet-accrosis.png" },
  { name: "Car & Bike Accessories", image: "/category/red-car.png" },
  { name: "Womens Fashion", image: "/category/womans bag.png" },
  { name: "Mens Fashion", image: "/category/mans-wallet.png" },
  { name: "Muslim Fashion", image: "/category/muslim-fashion.png" },
  { name: "Books & Novels", image: "/category/book.png" },
  { name: "Womens Fashion", image: "/category/women dress.png" },
  { name: "Mens Fashion", image: "/category/man-clothes.png" },
  { name: "Furniture", image: "/category/sofa.png" },
  { name: "TV & Home Entertainment", image: "/category/cooker.png" },
  { name: "Shoes & Bags", image: "/category/woman-shoes.png" },
  { name: "Fashion Accessories", image: "/category/ear-ring.png" },
  { name: "Laptops & Accessories", image: "/category/keyboards.png" },
  { name: "Health & Fitness Products", image: "/category/sports.png" },
  { name: "Shoes & Bags", image: "/category/man_shoes.png" },
  { name: "Gaming & Consoles", image: "/category/game.png" },
];

export default function Category() {
  return (
    <section className="px-2 sm:px-4 mt-6 md:mt-7 relative">
      {/* ---------- HEADING ---------- */}
      <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-black mb-4
        bg-gradient-to-r from-[#FF9999] to-[#f6f3f3] px-3 py-1 w-fit ">
        Categories
      </h2>

      {/* ---------- NAV BUTTONS (Desktop+) ---------- */}
      <button className="button-prev hidden md:flex absolute left-4 top-[55%] -translate-y-1/2 z-10
        bg-white shadow rounded-full p-2 hover:bg-[#FF4647] hover:text-white transition group">
        <ChevronLeft className="w-5 h-5 text-[#FF4647] group-hover:text-white" />
      </button>

      <button className="button-next hidden md:flex absolute right-4 top-[55%] -translate-y-1/2 z-10
        bg-white shadow rounded-full p-2 hover:bg-[#FF4647] hover:text-white transition group">
        <ChevronRight className="w-5 h-5 text-[#FF4647] group-hover:text-white" />
      </button>

      {/* ---------- SWIPER ---------- */}
      <Swiper
        modules={[Navigation]}
        navigation={{
          nextEl: ".button-next",
          prevEl: ".button-prev",
        }}
        spaceBetween={10}
        breakpoints={{
          0: { slidesPerView: 4 },
          480: { slidesPerView: 4 },
          640: { slidesPerView: 5 },
          768: { slidesPerView: 6 },
          1024: { slidesPerView: 7 },
          1280: { slidesPerView: 8 },
        }}
        className="pb-2"
      >
        {categories.map((cat, index) => (
          <SwiperSlide key={index}>
            <Link
              // Query string-e exact backend name jacche
              href={{
                pathname: "/products",
                query: { category: cat.name }
              }}
              className="group block pb-3 pt-2"
            >
              <div
                className="bg-white rounded-2xl border hover:border-[#FF4647]/50 border-[#f7d3d3]
                transition-transform duration-300 group-hover:scale-105 shadow-sm hover:shadow-md overflow-hidden "
              >
                {/* IMAGE */}
                <div className="w-full h-18 md:h-24 lg:h-28 flex items-center justify-center bg-gray-50">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="max-h-full object-contain p-2"
                  />
                </div>

                {/* TITLE */}
                <div className="bg-[#FF4647] py-1 text-center">
                  <p
                    className="text-[10px] sm:text-xs md:text-sm text-white font-medium px-2 truncate whitespace-nowrap"
                    title={cat.name}
                  >
                    {cat.name}
                  </p>
                </div>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
