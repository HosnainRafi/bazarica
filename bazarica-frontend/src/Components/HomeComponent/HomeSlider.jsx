"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroSection() {
  const mainSlides = [
    "/banners/slide-1.jpg",
    "/banners/slide-2.jpg",
    "/banners/slide-3.jpg",
  ];

  const sideBanners = [
    "/banners/side-banner2.jpg",
    "/banners/side-banner1.jpg",
  ];

  return (
    <section className="mt-2 md:mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-2">

        {/* ================= LEFT MAIN BANNER ================= */}
        <div className="lg:col-span-3">
          <div className="relative w-full aspect-[22/8] md:aspect-[24/8] md:rounded-md overflow-hidden">
            <Swiper
              modules={[Autoplay, Pagination, Navigation]}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              speed={1500} // smooth slow transition
              loop
              pagination={{ clickable: true }}
              navigation={{
                prevEl: ".hero-prev",
                nextEl: ".hero-next",
              }}
              className="w-full h-full"
            >
              {mainSlides.map((img, idx) => (
                <SwiperSlide key={idx}>
                  <div className="relative w-full h-full">
                    <Image
                      src={img}
                      alt={`Slide ${idx + 1}`}
                      fill
                      className="object-cover"
                      priority={idx === 0} // first slide loads fast
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Nav buttons */}
            <button className="hero-prev absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white shadow p-1 rounded-full">
              <ChevronLeft className="w-7 h-7 text-[#FF4647]" />
            </button>

            <button className="hero-next absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white shadow p-1 rounded-full">
              <ChevronRight className="w-7 h-7 text-[#FF4647]" />
            </button>
          </div>
        </div>

        {/* ================= RIGHT SIDE BANNERS ================= */}
        <div className="hidden lg:flex flex-col gap-2">
          {sideBanners.map((img, idx) => (
            <div key={idx} className="flex-1 rounded-md aspect-[24/8] relative overflow-hidden">
              <Image
                src={img}
                alt={`Side Banner ${idx + 1}`}
                fill
                className="object-fill"
              />
            </div>
          ))}
        </div>
      </div>

      {/* ================= DOT STYLE ================= */}
      <style jsx>{`
        :global(.swiper-pagination-bullet) {
          background: #ccc !important;
          opacity: 0.6;
        }
        :global(.swiper-pagination-bullet-active) {
          background: #ff4647 !important;
          width: 18px;
          height: 7px;
          border-radius: 6px;
        }
      `}</style>
    </section>
  );
}
