'use client';

import Link from "next/link";
import { FaRegHeart } from "react-icons/fa";
import { useSelector } from "react-redux";

const Favorite = () => {
  const count = useSelector((state) => state.favorites.count);

  return (
    <Link href="/user-dashboard/my-favorites">
      <button className="flex flex-col items-center gap-1 transition-colors relative">

        <FaRegHeart className="w-6 h-6 text-white" />

        {count > 0 && (
          <span
            className="absolute -top-1 -right-2 bg-white text-red-500 text-xs 
                       rounded-full w-4 h-4 flex items-center justify-center font-semibold"
          >
            {count}
          </span>
        )}

      </button>
    </Link>
  );
};

export default Favorite;
