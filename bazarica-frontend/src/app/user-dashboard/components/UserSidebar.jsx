"use client";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useGetMyCartsQuery } from "../../../../redux/slices/cartApi/cartApi";
import { useGetMyOrderQuery } from "../../../../redux/slices/orderApi/orderApi";
import { useGetReportsQuery } from "../../../../redux/slices/reportApi/reportApi";
// import {useGetMyQuestionsQuery} from "../../../../redux/slices/questionApi/questionApi"

import {
  ChevronRight,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Package,
  RefreshCcw,
  ShoppingCart,
  User,
  User as UserIcon,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";

export default function UserSidebar() {
  const { data: session } = useSession();
  const email = session?.user?.email;
  const [user, setUser] = useState(null);

  const rawPathname = usePathname();
  const [pathname, setPathname] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const { data: carts, isLoading: cartsLoading } = useGetMyCartsQuery(email, {
    skip: !email,
  });
  const { data: orders, isLoading: ordersLoading } = useGetMyOrderQuery(email, {
    skip: !email,
  });
  const { data: reportsData } = useGetReportsQuery(
    { userEmail: email },
    { skip: !email },
  );

  // // new
  // const { data: myQuestions = [] } = useGetMyQuestionsQuery();

  // const unseenReplies =
  //    myQuestions?.filter(q => q.answer && !q.isSeen)?.length || 0;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("/api/auth/user/update");
        setUser(res.data);
      } catch (err) {
        console.error("Sidebar user fetch failed", err);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    setPathname(rawPathname); // Fix hydration issue
  }, [rawPathname]);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  const menuItems = [
    { href: "/user-dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/user-dashboard/my-cart", label: "My Cart", icon: ShoppingCart },
    {
      href: "/user-dashboard/my-favorites",
      label: "My Favorites",
      icon: Heart,
    },
    { href: "/user-dashboard/my-orders", label: "My Orders", icon: Package },
    { href: "/user-dashboard/invoices", label: "Invoices", icon: FileText },
    {
      href: "/user-dashboard/reports",
      label: "Return & Exchange",
      icon: RefreshCcw,
      badge:
        reportsData?.reports?.filter((report) => report.status !== "resolved")
          ?.length || 0,
    },
    // {
    //      href: "/user-dashboard/my-questions",
    //      label: "My Questions",
    //      icon: MessageCircleQuestion
    // },
    { href: "/user-dashboard/profile", label: "My Profile", icon: User },
    // { href: "/user-dashboard/settings", label: "Settings", icon: Settings },
  ];

  const isActive = (href) => {
    if (href === "/user-dashboard") return pathname === href;
    return pathname?.startsWith(href);
  };

  return (
    <>
      <div className="">
        {/* Overlay */}
        {isOpen && (
          <div
            className="fixed inset-0  bg-opacity-50 z-30 md:hidden"
            onClick={closeSidebar}
          />
        )}

        {/* Toggle Button (Mobile) */}
        <button
          className="md:hidden p-3 fixed top-7 left-4 z-50 bg-primary text-white rounded-lg shadow-lg transition-all"
          onClick={toggleSidebar}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Sidebar */}
        <aside
          className={` bg-white shadow-md  h-screen md:static   z-40 left-0     transition-transform duration-300 ease-in-out  flex flex-col
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
        >
          {/* Header */}
          <div className="bg-primary mt-2 py-2 px-5 mx-1.5 text-white rounded-full shadow-md">
            <div className="flex items-center gap-4 py-1 ">
              {/* Avatar */}
              <div className="relative">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-linear-to-br from-white/30 to-white/10 border border-white/30 flex items-center justify-center">
                  {user?.profile_photo ? (
                    <Image
                      src={user.profile_photo}
                      alt={user.name}
                      width={48}
                      height={48}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <UserIcon className="w-6 h-6 text-white/90" />
                  )}
                </div>

                {/* Online indicator */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-primary rounded-full" />
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <h2 className="text-md font-semibold text-white truncate">
                  {user?.name || "User"}
                </h2>

                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-white/70 capitalize">
                    {session?.user?.role || "user"}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-white/40" />
                  <span className="text-[11px] text-green-300 font-medium">
                    Online
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 px-2 pt-1">
            {/* Cart Items */}
            <div className="relative flex-1 bg-white rounded-xl px-2 py-2 shadow hover:shadow-lg transition-shadow overflow-hidden">
              {/* Background Circle */}
              <div className="absolute -top-5 -right-5 w-16 h-16 bg-red-400 opacity-10 rounded-full"></div>

              {/* Content */}
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-full  text-primary shadow-md">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase">
                    Cart{" "}
                  </p>
                  <p className="text-xl font-bold text-gray-900">
                    {cartsLoading ? "..." : carts?.length || 0}
                  </p>
                </div>
              </div>
            </div>

            {/* Orders */}
            <div className="relative flex-1 bg-white rounded-xl px-2 py-2 shadow hover:shadow-lg transition-shadow overflow-hidden">
              {/* Background Circle */}
              <div className="absolute -top-5 -right-5 w-16 h-16 bg-red-400 opacity-10 rounded-full"></div>

              {/* Content */}
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center rounded-full  text-primary shadow-md">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-semibold uppercase">
                    Orders
                  </p>
                  <p className="text-xl font-bold text-gray-900">
                    {ordersLoading ? "..." : orders?.length || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Menu */}

          <nav className="flex-1 overflow-y-auto p-4 space-y-2 relative">
            <p className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2">
              Menu
            </p>

            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSidebar}
                  className="relative flex items-center justify-between gap-3 px-3 py-1 rounded-xl group transition-colors"
                >
                  {/* AnimatePresence for smooth active background transition */}
                  <AnimatePresence>
                    {active && (
                      <motion.div
                        layoutId="active-menu-bg"
                        className="absolute inset-0 rounded-xl bg-primary z-0"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      />
                    )}
                  </AnimatePresence>

                  <div className="relative z-10 flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg transition-colors duration-300 ${
                        active
                          ? "bg-white/20"
                          : "bg-gray-100 group-hover:bg-primary/10"
                      }`}
                    >
                      <Icon
                        size={18}
                        className={
                          active
                            ? "text-white"
                            : "text-gray-600 group-hover:text-primary"
                        }
                      />
                    </div>
                    <span
                      className={`font-semibold transition-colors duration-300 ${active ? "text-white" : "text-gray-700 group-hover:text-primary"}`}
                    >
                      {item.label}
                    </span>

                    {item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] ${active ? "bg-white text-primary" : "bg-primary text-white"}`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {/* Unseen reply badge
  {item.href === "/user-dashboard/my-questions" && unseenReplies > 0 && (
    <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full ml-1">
      {unseenReplies}
    </span>
  )} */}
                  </div>

                  {active && (
                    <ChevronRight
                      size={18}
                      className="relative z-10 text-white"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-900">
                    Need Help?
                  </p>
                  <p className="text-xs text-gray-600">
                    We&apos;re here for you
                  </p>
                </div>
              </div>
              <Link
                href="/helpSupport"
                className="block w-full text-center py-1 px-4 bg-primary text-white text-xs font-semibold rounded-lg hover:shadow-lg transition"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
