"use client";

import { ArrowLeft, Heart, MoreVertical } from "lucide-react";
import { MdOutlineShoppingCart } from "react-icons/md";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const ProductDetailsMobileNav = ({ productName }) => {
  const router = useRouter();
  const cartCount = useSelector((state) => state.cart.count);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // 👉 Outside click close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="lg:hidden fixed top-0 left-0 w-full z-50 bg-white shadow-sm px-4 py-3 flex items-center justify-between">

      {/* Back Button */}
      <button onClick={() => router.back()}>
        <ArrowLeft className="w-6 h-6 text-gray-700" />
      </button>

      {/* Product Name */}
      <h2 className="text-sm font-semibold text-gray-800 truncate max-w-[150px]">
        {productName}
      </h2>

      {/* Right Icons */}
      <div className="flex items-center gap-3 relative" ref={menuRef}>
        
        {/* Cart */}
        <div
          onClick={() => router.push("/user-dashboard/my-cart")}
          className="relative cursor-pointer"
        >
          <MdOutlineShoppingCart className="w-7 h-7 text-gray-700" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </div>

        {/* 3 Dot Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1 rounded-full hover:bg-gray-100 transition"
        >
          <MoreVertical className="w-6 h-6 text-gray-700" />
        </button>

        {/* Dropdown */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 top-10 w-44 bg-white border rounded-xl shadow-lg z-50 overflow-hidden"
            >
              <Link
                href="/user-dashboard/my-favorites"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-100 transition"
              >
                <Heart className="w-4 h-4 text-primary" />
                My Favorites
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default ProductDetailsMobileNav;