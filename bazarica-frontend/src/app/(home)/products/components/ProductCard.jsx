"use client";
import { useProductCompare } from "@/Components/Common/ProductCompareContext";
import { isCloudinaryImage } from "@/lib/utils";
import { Heart, Scale, Star, Truck } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import { useToggleFavoriteMutation } from "../../../../../redux/api/favoriteApi";
import {
  showErrorToast,
  showSuccessToast,
} from "../../../../Components/ui/toast";

import Image from "next/image";
import Link from "next/link";

export default function ProductCard({ product, isFavorite, onFavoriteToggle }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [toggleFavorite] = useToggleFavoriteMutation();
  const { addItem, isCompared } = useProductCompare();

  const isSeller = session?.user?.role === "seller";
  const compared = isCompared(product._id);

  const handleCardClick = (e) => {
    if (
      e.target.closest("button") ||
      e.target.closest("svg") ||
      e.target.closest(".no-redirect")
    )
      return;

    router.push(`/products/${product._id}`);
  };

  const handleFavoriteClick = async (e) => {
    e.stopPropagation();

    if (onFavoriteToggle) onFavoriteToggle();

    if (status === "loading") return;

    if (!session?.user?.email) {
      showErrorToast("Please login first");

      router.push("/login");
      return;
    }

    const wasFavorite = isFavorite; // ⭐ IMPORTANT

    try {
      await toggleFavorite({
        userEmail: session.user.email,
        productId: product._id,
      }).unwrap();

      // ✅ TOAST LOGIC
      if (wasFavorite) {
        showSuccessToast("Removed from favorites");
      } else {
        showSuccessToast("Added to favorites");
      }
    } catch (err) {
      console.error("Favorite toggle failed", err);
      showErrorToast("Something went wrong");
    }
  };

  const handleCompareClick = (e) => {
    e.stopPropagation();

    const result = addItem(product);

    if (result.ok) {
      showSuccessToast("Added to compare");
      return;
    }

    if (result.reason === "exists") {
      showErrorToast("This product is already in compare");
      return;
    }

    if (result.reason === "limit") {
      showErrorToast("You can compare up to 4 products at once");
      return;
    }

    showErrorToast("Unable to add this product to compare");
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : null;

  const shouldSkipOptimisation = isCloudinaryImage(product.imageUrl);

  return (
    <div
      key={product._id}
      className="group bg-white rounded-2xl border border-primary/20 overflow-hidden transition-all duration-300 cursor-pointer ease-out hover:shadow-md shadow-sm 
hover:border-[#FF4647] relative"
      onClick={handleCardClick}
    >
      {/* ❤️ Favorite */}
      {!isSeller && (
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 left-3 z-20 bg-white/90 p-1.5 rounded-full shadow-sm hover:scale-110 transition no-redirect"
        >
          <Heart
            className={`w-4 h-4 md:w-5 md:h-5 ${
              isFavorite ? "fill-red-500 text-red-500" : "text-primary"
            }`}
          />
        </button>
      )}

      {/* 🔥 Discount Badge */}
      {discountPercent && (
        <div
          className="absolute top-4 right-4 z-10"
          style={{ animation: "bounce 1s infinite" }}
        >
          <span className="bg-red-600 text-white px-1.5 md:px-2.5 py-1  rounded-full text-[10px] md:text-[11px]  font-semibold md:font-bold shadow-sm">
            -{discountPercent}% OFF
          </span>
        </div>
      )}

      {product?.freeDelivery?.isActive && (
        <div
          className={`absolute right-3 z-10 ${discountPercent ? "top-14" : "top-4"}`}
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
            <Truck className="h-3 w-3" /> Free Delivery
          </span>
        </div>
      )}

      {/* Image */}
      <div className=" overflow-hidden">
        <Image
          src={product.imageUrl}
          alt={product.name}
          width={300}
          height={180} // h-52 equivalent
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
          className="w-full h-45 md:h-[170px] lg:h-[180px] object-cover  transition-transform duration-700 ease-out group-hover:scale-110 "
          loading="lazy"
          unoptimized={shouldSkipOptimisation}
        />
      </div>

      {/* Rating */}
      <div className="flex justify-center items-center gap-1 mt-2 mb-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-2 h-2 md:w-2.5  md:h-2.5 ${
              i < (product.rating || 0)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>

      {/* Text */}
      <div className="px-4 text-center">
        <Link href={`/products/${product._id}`}>
          <h3 className="cursor-pointer  text-[12px]  md:text-[11px] leading-snug line-clamp-1 md:line-clamp-2 min-h-[15px] md:min-h-[31px] md:max-h-[31px] mb-0 font-semibold hover:text-primary text-gray-900/90">
            {product.name}
          </h3>
        </Link>

        {/* PRICE */}
        <div className="flex justify-center items-center gap-1 mb-1">
          <p className=" text-[16px] md:text-[19px]  font-bold text-primary flex  gap-0.5 items-center">
            {product.price}
            <FaBangladeshiTakaSign className="text-primary w-3 h-3 md:w-4 md:h-4" />
          </p>

          {product.originalPrice && product.originalPrice > product.price && (
            <p
              className="text-[9px] md:text-[10px] text-gray-500 flex items-center"
              style={{
                textDecoration: "line-through",
                textDecorationColor: "red",
                textDecorationThickness: "1px",
              }}
            >
              {product.originalPrice}
              <FaBangladeshiTakaSign className="w-2 h-2 md:h-2" />
            </p>
          )}
        </div>

        <div className="mb-3 flex gap-2">
          {!isSeller && (
            <button
              onClick={handleCompareClick}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-1 text-[11px] font-semibold transition no-redirect md:text-[12px] ${
                compared
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              {compared ? "Compared" : "Compare"}
            </button>
          )}

          <button
            onClick={() => router.push(`/products/${product._id}`)}
            className="bg-primary text-white flex-1 text-[12px] md:text-[14px] font-semibold py-1 md:py-1 rounded-xl hover:bg-red-500 transition no-redirect"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
