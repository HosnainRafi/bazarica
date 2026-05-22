"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useGetAllProductsQuery } from "../../../../redux/api/productApi";

const ShopCardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 animate-pulse relative">
    <div className="h-20 md:h-28 bg-gray-200" />
    <div className="absolute top-11 md:top-16 left-1/2 -translate-x-1/2 w-16 md:w-20 h-16 md:h-20 bg-gray-300 rounded-full border-4 border-white" />

    <div className="pt-8 pb-3 px-4 flex flex-col items-center">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4" />

      <div className="w-full flex justify-between mt-3 px-2 md:px-4 border-t pt-2">
        <div className="flex flex-col items-center gap-2">
          <div className="h-2 bg-gray-100 rounded w-10" />
          <div className="h-3 bg-gray-200 rounded w-6" />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="h-2 bg-gray-100 rounded w-10" />
          <div className="h-3 bg-gray-200 rounded w-6" />
        </div>
      </div>
    </div>
  </div>
);

const ShopPageClient = ({ vendors, products }) => {
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(20);

  const { isLoading: productsLoading } = useGetAllProductsQuery();

  const filteredVendors = vendors
  .filter((v) =>
    v.name?.toLowerCase().includes(search.toLowerCase())
  )
  .slice(0, visibleCount);

  const isDataLoading = productsLoading;

  return (
    <div className="min-h-screen pt-2 md:pt-3 pb-20 md:pb-10 max-w-[1370px] mx-auto">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 bg-[#ffeded] py-3 md:py-5 px-2 md:px-10 md:mx-4 mx-2 rounded-lg ">
        <div className="flex gap-6">
          <button className="bg-white border border-primary text-primary px-3 py-1 md:px-6 md:py-2 rounded-md text-sm md:text-md font-semibold shadow-sm">
            All Shops
          </button>
          <button className="text-[#FF4647] font-semibold text-md hover:underline">
            Best Selling Shop
          </button>
        </div>

       <div className="flex items-center w-full max-w-sm bg-white border border-[#FF4647] rounded-full overflow-hidden shadow-sm">
          <input
            type="text"
            placeholder="Search Your Shop....."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 md:py-2 py-1.5 md:text-sm text-xs focus:outline-none"
          />
          <button className="bg-[#FF4647] md:px-3 px-2 md:py-2 py-1 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-4.5 h-5 md:w-5 md:h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.35-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />
            </svg>
          </button>
        </div>
      

      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-3 md:gap-x-8 md:gap-y-6 px-2 md:px-4">
        {isDataLoading
          ? Array.from({ length: 10 }).map((_, index) => (
              <ShopCardSkeleton key={index} />
            ))
          : filteredVendors.map((vendor) => {
              const initials = vendor.name
                ?.split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")
                .toUpperCase();

              const shopProductCount =
                products?.filter(
                  (p) =>
                    p.vendorId === vendor._id ||
                    p.seller === vendor._id
                ).length || 0;

              return (
                <Link
                  key={vendor._id}
                  href={`/shop/${vendor._id}`}
                  className="group bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100 relative"
                >
                  <div className="h-20 md:h-28 bg-primary flex items-center justify-center relative">
                    <span className="text-white text-7xl font-bold opacity-20 uppercase">
                      {initials}
                    </span>
                  </div>

                  <div className="absolute top-11 md:top-16 left-1/2 -translate-x-1/2 w-16 md:w-20 h-16 md:h-20 bg-white rounded-full border shadow flex items-center justify-center overflow-hidden">
                    {vendor.profile_photo ? (
                      <img
                        src={vendor.profile_photo}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#FF4647] flex items-center justify-center text-xl font-bold text-white">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="pt-8 pb-3 px-4 text-center">
                    <h3 className="font-bold text-gray-800 text-md md:text-lg line-clamp-1">
                      {vendor.name}
                    </h3>

                    <div className="flex justify-between mt-3 px-2 md:px-4 border-t pt-2">
                      <div className="text-center">
                        <p className="text-[8px] md:text-[10px] text-gray-400 uppercase font-semibold">
                          Followers
                        </p>
                        <p className="font-bold text-sm md:text-md text-gray-700">
                          0
                        </p>
                      </div>

                      <div className="text-center">
                        <p className="text-[8px] md:text-[10px] text-gray-400 uppercase font-bold">
                          Products
                        </p>
                        <p className="font-bold text-sm md:text-md text-gray-700">
                          {shopProductCount}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
      </div>

   
      {/* LOAD MORE BUTTON */}
{filteredVendors.length < vendors.length && (
  <div className="flex justify-center mt-12">
    <button
      onClick={() => setVisibleCount((prev) => prev + 10)}
      className="px-6 py-2 bg-[#FF4647] text-white font-semibold rounded-full shadow hover:opacity-90 transition"
    >
      Load More Shops
    </button>
  </div>
)}
    </div>
  );
};

export default ShopPageClient;