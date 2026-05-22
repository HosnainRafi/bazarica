"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, ShoppingCart, User } from "lucide-react";
import { TbCategory2 } from "react-icons/tb";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";

export default function MobileFooter({ onCategoryClick }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [activePath, setActivePath] = useState(pathname);
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setActivePath(pathname);
    setNavigating(false); // stop loader when route changes
  }, [pathname]);

  const handlePrivateNav = (path) => {
    setActivePath(path);
    setNavigating(true);

    if (!session) {
      router.push(`/login?callbackUrl=${path}`);
    } else {
      router.push(path);
    }

    setTimeout(() => setNavigating(false), 400);
  };

  const active = (path) =>
    activePath === path ? "text-[#FF4647]" : "text-gray-500";

  const labelColor = (path) =>
    activePath === path ? "text-[#FF4647]" : "text-gray-600";

  const itemBase =
    "flex flex-col items-center transition-all duration-200 active:scale-90";

  return (
    <>
      {/* 🔥 Navigation Loading Overlay */}
      {navigating && (
        <div className="fixed inset-0 bg-white z-[9998] opacity-80 transition-opacity duration-200" />
      )}

      <nav
        className="
          fixed bottom-2 left-0 right-0 
          bg-white border-t shadow-md shadow-primary/20
          z-[9999] lg:hidden
          pointer-events-auto rounded-full mx-2
          border border-primary/70
        "
      >
        <div className="flex justify-around items-center py-2 text-xs">

          {/* HOME */}
          <Link
            href="/"
            onClick={() => setActivePath("/")}
            className={itemBase}
          >
            <Home className={`text-lg ${active("/")}`} />
            <span className={labelColor("/")}>Home</span>
          </Link>

          {/* CATEGORY */}
          <button
            onClick={onCategoryClick}
            className={`${itemBase} text-gray-600`}
          >
            <TbCategory2 className="text-lg" />
            <span className="text-[10px]">Category</span>
          </button>

          {/* CART */}
          <button
            onClick={() => handlePrivateNav("/user-dashboard/my-cart")}
            className={itemBase}
          >
            <ShoppingCart
              className={`text-lg ${active("/user-dashboard/my-cart")}`}
            />
            <span className={labelColor("/user-dashboard/my-cart")}>
              My Cart
            </span>
          </button>

          {/* PROFILE */}
          <button
            onClick={() => handlePrivateNav("/user-dashboard/profile")}
            className={itemBase}
          >
            <User className={`text-lg ${active("/user-dashboard/profile")}`} />
            <span className={labelColor("/user-dashboard/profile")}>
              Profile
            </span>
          </button>

        </div>
      </nav>
    </>
  );
}