"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import Swal from "sweetalert2";
import { HeartOff } from "lucide-react";
import { FaBangladeshiTakaSign } from "react-icons/fa6";


import {
  useGetFavoritesQuery,
  useToggleFavoriteMutation,
} from "../../../../redux/api/favoriteApi";
import { useState, useEffect } from "react";
import Loader from "../../../Components/Common/Loader";
import FavoritesSkeleton from "../../../Components/Common/FavoritesSkeleton";
import { showSuccessToast, showErrorToast } from "../../../Components/ui/toast.jsx"; 

export default function MyFavoritesPage() {
  const { data: session, status } = useSession();
  const [localFavorites, setLocalFavorites] = useState([]);

  const { data, isLoading,
 refetch } = useGetFavoritesQuery(
    { userEmail: session?.user?.email },
    { skip: !session?.user?.email }
  );

  const [toggleFavorite] = useToggleFavoriteMutation();

  useEffect(() => {
  if (data?.favorites) {
    // Sort by newest first
    const sortedFavorites = [...data.favorites].sort((a, b) => {
      // Use createdAt if available
      if (a.createdAt && b.createdAt) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      // Otherwise, fallback to _id (ObjectId has timestamp in first 8 chars)
      return parseInt(b._id.substring(0, 8), 16) - parseInt(a._id.substring(0, 8), 16);
    });

    setLocalFavorites(sortedFavorites);
  }
}, [data]);


  const handleRemove = async (productId) => {
    const result = await Swal.fire({
      title: "Remove from favorites?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, remove",
      confirmButtonColor: "#EF4444", 
      cancelButtonColor: "#6B7280",  
    });

    if (result.isConfirmed) {
      setLocalFavorites((prev) =>
        prev.filter((fav) => fav.productId !== productId)
      );

      try {
        await toggleFavorite({
          userEmail: session.user.email,
          productId,
        }).unwrap();
        refetch();
      } catch (err) {
        console.error("Failed to remove favorite:", err);
        Swal.fire(
          "Error!",
          "Failed to remove favorite. Please try again.",
          "error"
        );
      }
    }
  };
  
  if (isLoading) {
    return <FavoritesSkeleton />;}

  if (status === "loading") return <Loader />;
  

  return (
    <div className="md:pb-10 pb-16 pt-3 md:pt-0 px-2 md:px-0 ">
      <h1 className=" text-xl  text-center md:text-2xl font-bold mb-6 text-gray-800">
        My Favorites
      </h1>

      {localFavorites?.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-2">No favorite products</p>
          <Link href="/products" className="text-primary underline">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {localFavorites.map((fav) => {
            const product = fav.product || {};

            return (
              <div
                key={fav._id}
                className="bg-white border rounded-2xl shadow-sm hover:shadow-lg transition hover:border-primary relative cursor-pointer flex flex-col"
                onClick={(e) => {
                  if (e.target.closest("button")) return;
                  window.location.href = `/products/${product._id}`;
                }}
              >
                {/* Remove button */}
                <button
                  onClick={() => handleRemove(fav.productId)}
                  className="absolute top-3 right-3 bg-white p-2 rounded-full shadow hover:bg-gray-100 transition z-10"
                >
                  <HeartOff className="w-5 h-5 text-red-500" />
                </button>

                {/* Product image */}
                <div className="w-full h-36 md:h-42 overflow-hidden rounded-t-2xl">
                  <img
                    src={product.imageUrl || "/placeholder.png"}
                    alt={product.name || "Product"}
                    className="w-full h-full object-fill"
                  />
                </div>

                {/* Product info */}
                <div className="px-3 py-2 flex flex-col flex-grow text-center">
                  <h3 className="text-[11px] font-semibold text-gray-800 line-clamp-2 min-h-[30px]">
                    {product.name || "Unknown Product"}
                  </h3>

                  <p className="text-lg font-bold text-primary flex items-center justify-center gap-1">
                    <FaBangladeshiTakaSign />
                    {product.price ?? "N/A"}
                  </p>

                  {product._id && (
                    <Link
                      href={`/products/${product._id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-auto inline-block w-full bg-primary text-white text-xs py-1 rounded-xl hover:bg-red-500 transition"
                    >
                      View Details
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
