"use client";

import { usePathname } from "next/navigation";
import MobileFooter from "./MobileNav";
import Footer from "./Footer";
import MobileCategorySidebar from "./MobileCategorySidebar";
import { useState } from "react";
import { useSession } from "next-auth/react"; // সেশন ইম্পোর্ট করুন

export default function LayoutClient({ children }) {
  const pathname = usePathname();
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const { data: session } = useSession(); // সেশন ডাটা নিয়ে আসা

  // ইউজারের রোল বের করা
  const role = session?.user?.role;

  // ১. প্রোডাক্ট ডিটেইলস পেজে ফুটার হাইড করা
  const isProductPage = pathname.startsWith("/products/") && pathname.split("/").length === 3;

  // ২. সেলার এবং এডমিনের জন্য ফুটার হাইড করার লজিক
  // যদি ইউজার লগইন না থাকে (Guest) অথবা রোল যদি 'user' হয়, তবেই ফুটার দেখাবে।
  const showFooterForRole = !session || role === "user";

  return (
    <>
      {children}

      {/* Mobile Category Drawer */}
      <MobileCategorySidebar
        isOpen={isCategoryOpen}
        setIsOpen={setIsCategoryOpen}
      />

      {/* Mobile Footer Logic */}
      {!isProductPage && showFooterForRole && (
        <MobileFooter onCategoryClick={() => setIsCategoryOpen(true)} />
      )}

      {/* Desktop / normal footer */}
      <Footer />
    </>
  );
}