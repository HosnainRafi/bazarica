"use client";

import { motion } from "framer-motion";
import { ShieldCheck, RotateCcw, CheckCircle, Info } from "lucide-react";

export default function ReturnWarrantySection({
  warrantyRef,
  returnPolicy,
  warntyPolicy,
}) {
  return (
    <section
      ref={warrantyRef}
      id="warranty"
      className="pt-4 md:pt-7 scroll-mt-[80px]"
    >
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xl md:text-2xl font-bold mb-2 md:mb-4 flex items-center gap-2"
      >
        <ShieldCheck className="w-6 h-6 text-primary" />
        Return & Warranty
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-5">
        {/* Return */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative bg-white md:border rounded-lg p-3 md:p-6 md:shadow-sm overflow-hidden"
        >
          <RotateCcw className="absolute right-4 top-4 w-24 h-24 text-blue-200 opacity-20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-50">
                <RotateCcw className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                7-Day Easy Returns
              </h3>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">
              {returnPolicy && returnPolicy.trim() !== "" ? (
                returnPolicy
              ) : (
                <>
                  Change your mind? No problem. You can return this product
                  within{" "}
                  <span className="text-primary font-semibold">7 days</span> of
                  delivery. The item must be unused, unworn, and in its original
                  packaging with all tags intact.
                </>
              )}
            </p>

            <hr className="mt-3" />

            <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Subject to seller’s return policy review upon receipt.
            </div>
          </div>
        </motion.div>

        {/* Warranty */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative bg-white md:border rounded-lg p-3 md:p-6 md:shadow-sm overflow-hidden"
        >
          <ShieldCheck className="absolute right-4 top-4 w-24 h-24 text-blue-200 opacity-20" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-50">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">
                Manufacturer Warranty
              </h3>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed">
              {warntyPolicy && warntyPolicy.trim() !== "" ? (
                warntyPolicy
              ) : (
                "This product is protected by the official manufacturer warranty. It covers manufacturing defects as described in the warranty booklet."
              )}
            </p>

            <hr className="mt-3" />

            <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
              <Info className="w-4 h-4 text-blue-500" />
              Claims handled directly by manufacturer or seller.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
