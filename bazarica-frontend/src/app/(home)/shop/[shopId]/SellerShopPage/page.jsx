"use client";

import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { useGetAllProductsQuery } from "../../../../../../redux/api/productApi";
import { useGetVendorsQuery } from "../../../../../../redux/slices/sellerApi/sellerApi";
import Loader from "../../../../../Components/Common/Loader";
import ProductCard from "../../../products/components/ProductCard";
import ReviewAndRatingSection from "../../../products/components/ReviewAndRatingSection";

export default function SellerShopPage({ sellerId }) {
  const [activeTab, setActiveTab] = useState("products");
  // const [seller, setSeller] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [openMenu, setOpenMenu] = useState(false);

  // 🔹 Fetch all products
  const { data: products = [], isLoading: productsLoading } =
    useGetAllProductsQuery();
  const { data: vendors = [], isLoading: vendorLoading } = useGetVendorsQuery();

  //   image text

  const getInitials = (name = "") => {
    const words = name.trim().split(" ");
    if (words.length === 1) return words[0][0]?.toUpperCase();
    return words[0][0]?.toUpperCase() + words[1][0]?.toUpperCase();
  };

  //    favorite

  // // 🔹 Fetch seller details
  // useEffect(() => {
  //   const fetchSeller = async () => {
  //     try {
  //       const res = await axios.get("/api/auth/register");
  //       const sellers = res.data.filter((u) => u.role === "seller");
  //       const foundSeller = sellers.find(
  //         (s) => String(s._id) === String(sellerId)
  //       );
  //       if (foundSeller) setSeller(foundSeller);
  //     } catch (err) {
  //       console.error("Error fetching seller:", err);
  //     }
  //   };
  //   fetchSeller();
  // }, [sellerId]);

  const seller = vendors.find((v) => String(v._id) === String(sellerId));

  if (vendorLoading || productsLoading) return <Loader />;
  if (!seller) return <Loader />;

  // 🔹 Filter seller products
  const sellerProducts = products.filter((p) => {
    const vendorId = p.vendor?._id || p.vendorId || p.vendor;
    return String(vendorId) === String(sellerId) && p.status === "approved";
  });

  return (
    <div className="px-2 md:px-4 pt-3 pb-22 md:pb-10 max-w-[1370px] mx-auto">
      {/* 🔴 Banner */}
      <div className=" h-25 md:h-32 bg-primary rounded-md relative" />

      {/* 🏪 Shop Header (IMAGE + INFO SAME LINE) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className=" rounded-md  pl-6 py-5 
             -mt-16 relative z-10
             flex items-center justify-between"
      >
        {/* LEFT SIDE */}
        <div className="flex items-center gap-3  md:gap-5 -mt-4  md:-mt-7">
          {/* Image / Initials */}

          {seller.profile_photo ? (
            <img
              src={seller.profile_photo || "/default-profile.png"}
              alt="Seller"
              className="w-26 h-27  md:w-40 md:h-35 rounded-md object-cover border-4 border-white shadow-md"
            />
          ) : (
            <div
              className="w-28 h-28 md:w-40 md:h-40 
                 rounded-md border-4 border-white shadow-md
                 bg-white flex items-center justify-center"
            >
              <span className="text-2xl md:text-4xl font-bold text-primary">
                {getInitials(seller.shopName || seller.name)}
              </span>
            </div>
          )}

          {/* Shop Info */}
          <div>
            <h2 className=" text-lg md:text-3xl font-bold leading-tight mt-16">
              {seller.shopName || seller.name}
            </h2>

            <div className="flex  items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-500 mt-1 ">
              <span>Follows</span>
              <span>|</span>
              <span className="text-yellow-500 text-xs md:text-sm">★★★★★</span>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="relative flex items-center gap-1 md:gap-3  mt-10">
          {/* Dropdown */}
          <button
            onClick={() => setOpenMenu((prev) => !prev)}
            className="border border-primary text-primary px-1 py-1 md:px-3  md:py-2 rounded-md hover:bg-primary hover:text-white transition"
          >
            <ChevronDown size={18} />
          </button>

          {/* Follow */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="bg-primary text-white px-4 py-1 md:px-8 md:py-2 rounded-md hover:bg-red-500 transition"
          >
            Follow
          </motion.button>

          {/* Dropdown Menu */}
          {openMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 top-full mt-2 w-44 
                   bg-white border rounded-md shadow-md z-20"
            >
              <button
                onClick={() => {
                  setActiveTab("reviews");
                  setOpenMenu(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-red-50"
              >
                Add Reviews
              </button>
              <button className="w-full text-left px-4 py-2 text-red-500 hover:bg-red-50">
                Report
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* 🧭 Tabs */}
      <div className="flex items-center gap-4 mt-3 px-2">
        <button
          onClick={() => setActiveTab("products")}
          className={`px-3 md:px-6 py-1 md:py-2 rounded-md font-medium border border-primary text-primary transition ${
            activeTab === "products"
              ? "bg-primary text-white "
              : "hover:bg-gray-100"
          }`}
        >
          All Products
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`px-3 md:px-6 py-1 md:py-2 rounded-md font-medium border border-primary   text-primary transition ${
            activeTab === "reviews"
              ? "bg-primary text-white border-primary"
              : "hover:bg-gray-100"
          }`}
        >
          Reviews
        </button>
      </div>
      <div className="mt-3 border-b border-primary/60" />

      {/* 🛒 Products */}
      {activeTab === "products" && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 mt-4">
          {sellerProducts.length ? (
            sellerProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isFavorite={favorites.includes(product._id)}
              />
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 mt-6">
              No products found for this seller.
            </p>
          )}
        </div>
      )}

      {/* ⭐ Reviews */}
      {activeTab === "reviews" && (
        <div className="mt-6">
          <ReviewAndRatingSection
            entityId={sellerId}
            entityType="store"
            title="Shop Reviews"
            shareTitle={`Review ${seller.shopName || seller.name}`}
            shareDescription="Tell other customers about product quality, delivery, and support from this store."
            emptyMessage="No store reviews yet. Be the first customer to review this shop."
            verifiedLabel="customer store reviews"
            buttonLabel="Write Store Review"
          />
        </div>
      )}
    </div>
  );
}
