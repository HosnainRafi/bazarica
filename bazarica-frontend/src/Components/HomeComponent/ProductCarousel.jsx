"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs, FreeMode } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";
import "swiper/css/free-mode";

export default function ProductCarousel({ images = [], alt = "Product image" }) {
  const thumbsSwiperRef = useRef(null);

  const imgs = images.length
    ? images
    : [
        "https://swiperjs.com/demos/images/nature-1.jpg",
        "https://swiperjs.com/demos/images/nature-2.jpg",
        "https://swiperjs.com/demos/images/nature-3.jpg",
        "https://swiperjs.com/demos/images/nature-4.jpg",
      ];

  return (
    <div className="w-full max-w-4xl mx-auto">

      {/* Main Slider - Smooth */}
      <Swiper
        modules={[Navigation, Pagination, Thumbs]}
        spaceBetween={10}
        loop={true}
        speed={500}                 // smoother transition
        resistance={true}
        resistanceRatio={0.75}      // smooth drag feeling
        grabCursor={true}           // desktop dragging
        navigation
        pagination={{ clickable: true }}
        thumbs={{ swiper: thumbsSwiperRef.current }}
        className="rounded-xl overflow-hidden"
      >
        {imgs.map((src, i) => (
          <SwiperSlide key={i}>
            <div className="w-full h-[400px] md:h-[590px] lg:h-[590px]  flex items-center justify-center">
              <img
                src={src}
                alt={`${alt} ${i + 1}`}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Thumbnails - Smooth scroll */}
      <div className="mt-3">
        <Swiper
          onSwiper={(swiper) => (thumbsSwiperRef.current = swiper)}
          modules={[Thumbs, FreeMode]}
          spaceBetween={8}
          slidesPerView={4}
          freeMode={true}               // smooth dragging
          watchSlidesProgress
          breakpoints={{
             0: { slidesPerView: 2 },       // very small phones
            360: { slidesPerView: 3 },     // small phones
            480: { slidesPerView: 3.5 },   // medium phones
            640: { slidesPerView: 4 },     // large phones
            768: { slidesPerView: 4 },   // small tablets
            900: { slidesPerView: 5 },     // tablets
           1024: { slidesPerView: 5 },    // normal laptop
           1280: { slidesPerView: 6 },    // big laptop
           1440: { slidesPerView: 6 },  // desktop
           1600: { slidesPerView: 7 },    // large desktop
       }}
      className="product-thumbs"
           >
             {imgs.map((src, i) => (
              <SwiperSlide key={`thumb-${i}`} className="cursor-pointer">
              <div className="w-full h-20 md:h-24 lg:h-28 bg-gray-50 rounded-md overflow-hidden flex items-center justify-center border">
             <img src={src} alt={`thumb-${i}`} className="w-full h-full object-cover" />
           </div>
          </SwiperSlide>
            ))}  

        </Swiper>

      </div>
    </div>
  );
}
