"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import { AiFillThunderbolt } from "react-icons/ai";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import Image from "next/image";

/* =========================
   Header Timer (Same UI)
========================= */
function HeaderTimer({ endAt }) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });

  useEffect(() => {
    if (!endAt) return;

    const timer = setInterval(() => {
      const diff = new Date(endAt) - new Date();

      if (diff <= 0) {
        setTimeLeft((p) => ({ ...p, expired: true }));
        clearInterval(timer);
      } else {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
          expired: false,
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endAt]);

  const format = (n) => String(n).padStart(2, "0");

  if (!endAt || timeLeft.expired) {
    return <span className="text-primary font-bold">Ended</span>;
  }

  return (
    <>
      <span className="bg-primary text-white px-2 py-0.5 rounded-xl">
        {format(timeLeft.days)}
      </span>{" "}
      :
      <span className="bg-primary text-white px-2 py-0.5 rounded-xl">
        {format(timeLeft.hours)}
      </span>{" "}
      :
      <span className="bg-primary text-white px-2 py-0.5 rounded-xl">
        {format(timeLeft.minutes)}
      </span>{" "}
      :
      <span className="bg-primary text-white px-2 py-0.5 rounded-xl">
        {format(timeLeft.seconds)}
      </span>
    </>
  );
}

/* =========================
   Main Component
========================= */

export default function FlashSaleClient({ initialProducts }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    setProducts(initialProducts || []);
  }, [initialProducts]);

  // ⭐ Soonest Ending Time
  const soonestEndTime =
    products.length > 0 ? products[0]?.flashSale?.endAt : null;

  return (
    <section className="w-full px-2 md:px-4 mt-4 md:mt-4 rounded-md">
      <div className="grid grid-cols-1 lg:grid-cols-14 gap-3">

        {/* ================= LEFT SIDE ================= */}
        <div className="lg:col-span-11 bg-gradient-to-r from-[#fcb6b6] via-[#f8cfcf] to-[#fcb6b6] px-2 md:px-4 py-1 border border-[#fe9696] rounded-md">

          {/* HEADER */}
          <div className="flex items-center justify-between flex-wrap gap-3 mb-1">

            <div className="flex items-center gap-4">
              <h2 className="text-[20px] md:text-[21px] font-bold flex items-center gap-1">
                Flash <AiFillThunderbolt className="text-red-500" /> Sale
              </h2>

              <div className="hidden md:flex items-center gap-1 text-xs font-semibold">
                {products.length > 0 && soonestEndTime ? (
                  <HeaderTimer endAt={soonestEndTime} />
                ) : (
                  <span>Loading...</span>
                )}

                <span className="ml-1 text-primary bg-white border border-primary px-2 py-0.5 rounded-md">
                  Left
                </span>
              </div>
            </div>

            {/* See All Desktop */}
            <Link href="/special-offers" className="hidden md:block">
              <button className="border-red-400 text-red-500 hover:bg-red-50 border px-3 text-sm py-0.5 rounded-xl font-semibold bg-white">
                See All
              </button>
            </Link>
          </div>

          {/* MOBILE TIMER */}
          <div className="md:hidden flex justify-between items-center mb-1">
            <div className="flex items-center gap-1 text-xs font-semibold">
              {products.length > 0 && soonestEndTime ? (
                <HeaderTimer endAt={soonestEndTime} />
              ) : (
                <span>Loading...</span>
              )}

              <span className="ml-1 text-primary bg-white border border-primary px-2 py-1 rounded-md">
                Left
              </span>
            </div>

            <Link href="/products">
              <button className="border-red-400 text-primary hover:bg-red-50 border px-2 text-sm py-1 rounded-xl font-semibold bg-white">
                See All
              </button>
            </Link>
          </div>

          {/* ================= SLIDER ================= */}
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 4000 }}
            speed={1000}
            spaceBetween={12}
            slidesPerView={2.5}
            breakpoints={{
              640: { slidesPerView: 2.5 },
              768: { slidesPerView: 4 },
              1024: { slidesPerView: 5 },
            }}
          >
            {products.map((product) => {
              const discount =
                product.originalPrice && product.flashSalePrice
                  ? Math.round(
                      ((product.originalPrice - product.flashSalePrice) /
                        product.originalPrice) *
                        100
                    )
                  : 0;

              return (
                <SwiperSlide key={product._id}>
                  <div className="relative bg-white rounded-2xl border border-primary/30 shadow-sm flex flex-col text-center overflow-hidden group">

                    {/* IMAGE */}
                    <div className="relative w-full h-28 md:h-[165px] bg-gray-50 overflow-hidden rounded-t-md">
                      <Image
                        src={product.imageUrl || "/placeholder.png"}
                        alt={product.name}
                        fill
                        className="object-cover h-transition-transform duration-700 group-hover:scale-110"
                      />

                      <span className="absolute top-3 left-3 hidden md:block bg-primary/10 text-primary px-2 py-1 text-[10px] rounded-full">
                        <AiFillThunderbolt className="inline mr-1" />
                        Flashsale
                      </span>

                      {discount > 0 && (
                        <span className="absolute top-3 right-2 text-[9px] bg-red-600 text-white px-2 py-1 rounded-full font-bold animate-bounce">
                          -{discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* INFO */}
                    <div className="px-3 pt-1 pb-2 flex flex-col flex-grow">

                      <Link href={`/products/${product._id}`}>
                        <p className="text-[12px] line-clamp-1 hover:text-primary">
                          {product.name}
                        </p>
                      </Link>

                      <div className="flex items-end gap-1 mt-1">
                        <span className="text-primary font-bold flex items-center text-lg">
                          {product.flashSalePrice}
                          <FaBangladeshiTakaSign className="w-3 h-3" />
                        </span>

                        {product.originalPrice && (
                          <span className="text-[11px] text-gray-400 line-through flex items-center">
                            {product.originalPrice}
                            <FaBangladeshiTakaSign className="w-2 h-2" />
                          </span>
                        )}
                      </div>

                      <Link href={`/products/${product._id}`}>
                        <button className="hidden md:block mt-2 w-full bg-primary text-white text-sm py-1 rounded-xl hover:bg-red-500">
                          View Details
                        </button>
                      </Link>
                    </div>

                    <Link
                      href={`/products/${product._id}`}
                      className="absolute inset-0 z-10"
                    />
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>

        {/* ================= RIGHT SIDE ================= */}
        <div className="lg:col-span-3 hidden lg:block">
          <img
            src="/flash-sell.jpeg"
            alt="Flash Sale"
            className="w-full h-full rounded-md object-cover border border-[#fb8c8c]"
          />
        </div>

      </div>
    </section>
  );
}