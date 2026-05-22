"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { Eye, Star } from "lucide-react";
import { FaBangladeshiTakaSign } from "react-icons/fa6";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function SuggestedProductsCarousel({ category, productId }) {
    const [suggest, setSuggest] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                let url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/products/suggest?category=${encodeURIComponent(
                    category
                )}&productId=${productId}`;
                const res = await axios.get(url);
                setSuggest(res.data || []);
            } catch (err) {
                console.error("Failed to fetch suggested products:", err);
            } finally {
                setLoading(false);
            }
        };

        if (category && productId) {
            fetchProducts();
        }
    }, [category, productId]);

    if (loading) {
        return (
            <div className="text-center py-10 text-gray-500 font-medium">
                Loading suggestions...
            </div>
        );
    }

    if (!suggest.length) {
        return (
            <div className="text-center pb-14 mb-6 md:mb-3 text-gray-400 text-lg">
                Sorry, nothing to suggest.
            </div>
        );
    }

    return (
        <section className="px-5 bg-white mt-2 mb-14 md:mb-6 md:mt-4 rounded-md pt-2 md:pt-3 pb-2  ">
            <div className="max-w-7xl mx-auto ">
                <h2 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2 mb-2 md:mb-4 ">
                  <Eye className="w-5 h-5 text-primary" />
  Customer Also Viewed
                </h2>

                <Swiper
                    modules={[Navigation, Pagination]}
                    spaceBetween={18}
                    slidesPerView={2}
                    navigation
                    pagination={{ clickable: true }}
                    breakpoints={{
                        740: { slidesPerView: 2 },
                        1024: { slidesPerView: 5 },
                    }}
                >
    {suggest.map((product) => {
  const hasDiscount =
    product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;
    //  Determine displayed price
  const displayPrice =
    hasDiscount && product.price !== product.originalPrice
      ? product.price
      : product.originalPrice;

  return (
    <SwiperSlide key={product._id} className="md:pb-4 pb-2">
      <Link
        href={`/products/${product._id}`}
        className="block bg-white border border-gray-200 hover:border-red-400 hover:shadow-md transition overflow-hidden shadow-sm rounded-2xl relative"
      >
         {/*  Discount Badge */}
        {hasDiscount && discountPercent > 0 && (
          <div className="absolute top-3 right-3 z-10 animate-[bounce_1s_infinite]">
            <span className="bg-red-600 text-white px-2 py-1 rounded-full text-[10px] md:text-[11px] font-bold shadow-sm">
              -{discountPercent}% OFF
            </span>
          </div>
        )}

        {/* Image */}
        <div className="md:h-44 h-38 bg-gray-100 flex items-center justify-center overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover hover:scale-105 transition-transform duration-300 ease-in-out"
          />
        </div>

        {/* Info */}
        <div className="md:p-4 p-2">
          <h3 className="text-xs md:text-sm font-semibold text-gray-900 line-clamp-1">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center md:mt-2 text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={12}
                className={i < (product.rating || 0) ? "fill-yellow-400" : "text-gray-300"}
              />
            ))}
            <span className="ml-1 text-xs text-gray-500">({product.rating || 0})</span>
          </div>

          {/* Price */}
          <div className="mt-1 md:mt-2 font-bold text-primary text-lg md:text-2xl flex items-center">
            <FaBangladeshiTakaSign className="w-5 h-5" />
            {displayPrice}

           {hasDiscount && discountPercent > 0 && (
              <span
                className="text-sm text-gray-400 flex items-center ml-2"
                style={{
                  textDecoration: "line-through",
                  textDecorationColor: "red",
                  textDecorationThickness: "1px",
                }}
              >
                {product.originalPrice}
                <FaBangladeshiTakaSign className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>
      </Link>
    </SwiperSlide>
  );
})}

                </Swiper>
            </div>

            {/*  CUSTOM SWIPER COLORS (Primary Arrow + Primary Pagination) */}
            <style jsx global>{`
                /* Navigation arrows */
                .swiper-button-next,
                .swiper-button-prev {
                    color: var(--primary) !important;
                }

                .swiper-button-next:hover,
                .swiper-button-prev:hover {
                    opacity: 0.7;
                }

                /* Pagination bullets */
                .swiper-pagination-bullet {
                    background: #d1d5db !important; /* gray */
                    opacity: 1 !important;
                }

                /* Active bullet = primary color */
                .swiper-pagination-bullet-active {
                    background: var(--primary) !important;
                }
            `}</style>
        </section>
    );
}
