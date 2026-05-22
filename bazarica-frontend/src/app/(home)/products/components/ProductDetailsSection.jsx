"use client";

import { isCloudinaryImage } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const ProductDetailsSection = ({ product, detailsRef }) => {
  const [expanded, setExpanded] = useState(false);
  const [index, setIndex] = useState(0);

  const previewLength = 300;

  const isLong =
    product?.description && product.description.length > previewLength;

  const previewText = isLong
    ? product.description.slice(0, previewLength)
    : product.description;

  // ✅ backend aligned images
  const images =
    product?.productImages?.length > 0
      ? [product.imageUrl, ...product.productImages]
      : [product.imageUrl];

  const clampIndex = (i) => (i + images.length) % images.length;

  const prev = () => setIndex((i) => clampIndex(i - 1));
  const next = () => setIndex((i) => clampIndex(i + 1));

  return (
    <section id="details" ref={detailsRef} className="pt-6 scroll-mt-[140px] ">
      {/* TITLE */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2"
      >
        <Info className="w-5 h-5 text-primary" />
        Product Details
      </motion.h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 bg-white rounded-xl p-4 md:p-6 shadow-sm">
        {/* LEFT — DESCRIPTION */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-gray-700 text-sm md:text-md leading-[1] "
        >
          {product?.description ? (
            <div className="space-y-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={expanded ? "full" : "preview"}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="overflow-hidden pt-2 pb-2"
                >
                  <p
                    className="m-0 whitespace-pre-line"
                    dangerouslySetInnerHTML={{
                      __html: expanded ? product.description : previewText,
                    }}
                  />
                </motion.div>
              </AnimatePresence>

              {isLong && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setExpanded(!expanded)}
                  className="inline-flex items-center gap-1 text-primary font-medium 
                     bg-primary/10 px-3 py-1.5 rounded-md 
                     hover:bg-primary/20 transition-colors"
                >
                  {expanded ? "Show Less" : "Show More"}
                  {expanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </motion.button>
              )}
            </div>
          ) : (
            <p className="text-gray-500 m-0">
              No additional product details provided.
            </p>
          )}
        </motion.div>

        {/* RIGHT — STACKED SLIDER GALLERY */}
        <div className="relative h-[290px] lg:h-[480px] md:h-[450px] flex items-center justify-center overflow-hidden ">
          <AnimatePresence initial={false}>
            {images.map((img, i) => {
              const offset = clampIndex(i - index);

              if (offset > 2 || offset < -2) return null;

              return (
                <motion.div
                  key={img}
                  className="absolute  w-[90%] md:w-[80%] h-full rounded-2xl overflow-hidden bg-gray-100 shadow-lg  "
                  style={{ zIndex: 10 - Math.abs(offset) }}
                  initial={false}
                  animate={{
                    x: offset * 120,
                    scale: offset === 0 ? 1 : 0.9,
                    opacity: offset === 0 ? 1 : 0.5,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 30,
                  }}
                  onClick={() => setIndex(i)}
                >
                  <Image
                    src={img}
                    alt="Product image"
                    fill
                    unoptimized={isCloudinaryImage(img)}
                    className="object-contain p-2 "
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Controls */}
          {images.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 z-10 bg-primary hover:bg-red-500 shadow p-1 md:p-2 rounded-full"
              >
                <ChevronLeft className="w-5 h-5 text-white " />
              </button>
              <button
                onClick={next}
                className="absolute right-2 z-10 bg-primary  hover:bg-red-500 shadow p-1 md:p-2 rounded-full"
              >
                <ChevronRight className="w-5 h-5 text-white" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductDetailsSection;
