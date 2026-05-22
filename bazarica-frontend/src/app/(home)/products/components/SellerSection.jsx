// SellerSection.jsx
"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";

import { Eye, Store, } from "lucide-react";
import Link from "next/link";

const SellerSection = ({ product, sellerRef }) => {
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!product?.vendorId) {
      setLoading(false);
      return;
    }

    const fetchVendor = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/user/vendors`);
      
        const sellers = res.data.filter((u) => u.role === "seller");
        const matchedVendor = sellers.find((v) => v._id === product.vendorId);
        setVendor(matchedVendor || null);
      } catch (err) {
        console.error("Error fetching vendor:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [product?.vendorId]);

  if (loading)
    return <p className="text-gray-500 text-center py-4">Loading vendor...</p>;
  if (!vendor)
    return <p className="text-gray-500 text-center py-4">Vendor not found.</p>;

  const initials = vendor.name
    ?.split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <section ref={sellerRef} id="seller" className="pt-4 md:pt-6 scroll-mt-[80px]">
      <h2
        
        className="text-xl md:text-2xl font-bold mb-3 md:mb-4 flex items-center gap-2"
      >

         <Store className="w-5 h-5 text-primary" />
        Seller
      </h2>

      <div className=" p-3 md:p-6  rounded-xl bg-white 
       hover:shadow-sm transition-shadow duration-300">
        <div className="flex items-center gap-2 md:gap-6">
          {/* Vendor Image or Initials */}
          <div className="flex-shrink-0">
            {vendor.profile_photo ? (
              <img
                src={vendor.profile_photo}
                alt={vendor.name || "Vendor"}
                className="w-15 h-15 md:w-20 md:h-20 rounded-full object-fill border border-primary"
              />
            ) : (
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#FF4647] flex items-center justify-center text-white font-semibold text-lg md:text-xl border border-gray-200">
                {initials || "NA"}
              </div>
            )}
          </div>

          {/* Vendor Info */}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-primary text-md md:text-xl">
                  {vendor.name || "Unknown Vendor"}
                </p>
                <p className="md:text-sm  text-xs text-gray-500">
                  Verified Seller
                  {/* {vendor.location || "-"} */}
                  </p>
              </div>

              {vendor.rating > 0 && (
                <div className="text-yellow-400 text-sm md:text-base flex items-center">
                  {Array.from({ length: Math.floor(vendor.rating) }).map((_, i) => (
                    <span key={i}>⭐</span>
                  ))}
                </div>
              )}
            </div>

            {/* <p className=" hidden md:block mt-3 text-gray-700 text-sm md:text-base">
              {vendor.description || "No vendor information provided."}
            </p> */}
          </div>
          

          <Link
  href={`/shop/${product.vendorId}`}
  className="bg-primary/10 px-2 py-1 md:px-4 md:py-1.5 text-red-500 rounded-full font-semibold flex items-center gap-1 md:gap-2 border border-primary text-sm"
>
  <Eye className="w-3 h-3 md:h-5 md:w-5" />
  View Shop
</Link>
        </div>
      </div>
    </section>
  );
};

export default SellerSection;
