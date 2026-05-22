"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function MidBanner() {
  return (
    <section className="px-2 sm:px-4  mt-2 md:mt-4">
      {/* Aspect ratio changes by device */}
      <div
        className="
          relative w-full  aspect-[24/6]
          md:aspect-[21/3] 
          rounded-md overflow-hidden
        "
      >
        {/* Background Image */}
        <Image
          src="/banner-bg.jpg"
          alt="Banner Image"
          fill
          priority
          className="object-cover"
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#f74444]/95 to-[#fca1a1]/95" />

        {/* Content */}
        <div
          className="
            relative z-10 h-full
            flex items-center justify-between
            px-4 sm:px-6 md:px-12
          "
        >
          {/* LEFT TEXT */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="text-white font-bold 
              text-md  md:text-3xl lg:text-4xl">
              BUSINESS CONFERENCE
            </h2>

            <p className="text-white mt-1 sm:mt-2 
              text-[11px] sm:text-sm md:text-base">
              20–21 NOVEMBER
            </p>
          </motion.div>

          {/* RIGHT BUTTON */}
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <button
              className="
                bg-white text-[#FF4647]
                text-[10px] sm:text-xs md:text-sm
                font-semibold md:font-bold
                px-4 sm:px-6 md:px-10
                py-1.5 sm:py-2.5
                rounded-full
                border border-[#ff8b8b]
                shadow-sm
                transition-all duration-300
                hover:scale-105 hover:shadow-md
                hover:bg-[#FF4647] hover:text-white
              "
            >
              JOIN NOW
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
