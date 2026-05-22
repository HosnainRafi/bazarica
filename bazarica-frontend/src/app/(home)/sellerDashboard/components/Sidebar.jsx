"use client";

import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Bell,
  Boxes,
  Calculator,
  ChevronRight,
  Coins,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  RefreshCcw,
  Settings,
  ShoppingCart,
  User,
  X,
} from "lucide-react";

import Image from "next/image";
import { useGetVendorNotificationsQuery } from "../../../../../redux/slices/notificationApi/notificationApi";
import { useGetVendorOrdersQuery } from "../../../../../redux/slices/orderApi/orderApi";
import { useGetReportsQuery } from "../../../../../redux/slices/reportApi/reportApi";
import { useSellerDashboardQuery } from "../../../../../redux/slices/sellerApi/sellerApi";

export default function SellerSidebar() {
  const { data: session } = useSession();
  const [user, setUser] = useState(null);
  const vendorId = session?.user?.id;

  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  /* ---------------- DATA ---------------- */
  const { data } = useSellerDashboardQuery(vendorId, { skip: !vendorId });
  const { data: orders } = useGetVendorOrdersQuery(vendorId, {
    skip: !vendorId,
  });
  const { data: reportData } = useGetReportsQuery(
    {
      vendorEmail: session?.user?.email,
      status: "pending_vendor_review",
    },
    { skip: !session?.user?.email },
  );
  const { data: notificationData } = useGetVendorNotificationsQuery(
    { vendorId, limit: 10 },
    { skip: !vendorId },
  );
  console.log("SellerSidebar orders:", orders);
  const totalProducts = data?.statusCounts?.total || 0;
  const totalOrders = orders?.orders?.length || 0;
  const unreadNotifications = notificationData?.unreadCount || 0;
  const pendingReturnRequests = reportData?.reports?.length || 0;
  // orders.orders.length;
  const pendingOrders = orders?.orders?.filter(
    (o) =>
      ["pending", "pending_admin_approval", "pending_vendor_approval"].includes(
        o.status?.toLowerCase() || "pending",
      ) || !o.status,
  ).length;

  /* ---------------- MENU ---------------- */
  const menuItems = [
    { href: "/sellerDashboard", label: "Overview", icon: LayoutDashboard },
    {
      href: "/sellerDashboard/vendor/my-product",
      label: "My Products",
      icon: Package,
      badge: totalProducts,
    },
    {
      href: "/sellerDashboard/vendor/orders",
      label: "Orders",
      icon: ShoppingCart,
      badge: pendingOrders,
    },
    {
      href: "/sellerDashboard/vendor/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
    {
      href: "/sellerDashboard/vendor/return-exchange",
      label: "Return & Exchange",
      icon: RefreshCcw,
      badge: pendingReturnRequests > 0 ? pendingReturnRequests : undefined,
    },
    {
      href: "/sellerDashboard/vendor/combo-offers",
      label: "Combo Offers",
      icon: Boxes,
    },
    {
      href: "/sellerDashboard/vendor/add-product",
      label: "Add Product",
      icon: Plus,
    },
    {
      href: "/sellerDashboard/profile",
      label: "My Profile",
      icon: User,
    },
    {
      href: "/sellerDashboard/vendor/calculator",
      label: "Calculator",
      icon: Calculator,
    },
    {
      href: "/sellerDashboard/vendor/settings",
      label: "Settings",
      icon: Settings,
    },
    {
      href: "/sellerDashboard/vendor/payouts",
      label: "Earnings & Wallet",
      icon: Coins,
    },
    {
      href: "/sellerDashboard/vendor/invoices",
      label: "Invoices",
      icon: FileText,
    },
  ];

  // When on add-product or my-product pages, only those two routes remain enabled
  const allowedWhenRestricted = [
    "/sellerDashboard",
    "/sellerDashboard/vendor/add-product",
    "/sellerDashboard/vendor/my-product",
    "/sellerDashboard/vendor/orders",
    "/sellerDashboard/vendor/notifications",
    "/sellerDashboard/vendor/return-exchange",
    "/sellerDashboard/vendor/combo-offers",
    "/sellerDashboard/profile",
    "/sellerDashboard/vendor/calculator",
    "/sellerDashboard/vendor/payouts",
    "/sellerDashboard/vendor/invoices",
    "/sellerDashboard/vendor/settings",
  ];
  // Treat being "on" a restricted page when pathname starts with any allowed route
  const isRestrictedMode = allowedWhenRestricted.some((r) =>
    pathname?.startsWith(r),
  );
  const isActive = (href) => {
    if (href === "/sellerDashboard") {
      return pathname === "/sellerDashboard";
    }
    return pathname.startsWith(href);
  };

  /* ---------------- FETCH USER ---------------- */
  useEffect(() => {
    // Prefer session data first
    if (session?.user) {
      setUser(session.user);
    }

    // Optionally fetch updated user from API
    const fetchUser = async () => {
      try {
        const res = await axios.get("/api/auth/user/update");
        setUser(res.data);
      } catch (err) {
        console.error("Sidebar user fetch failed", err);
      }
    };
    fetchUser();
  }, [session]);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Toggle */}
      <button
        className="md:hidden fixed top-5 left-4 z-50 bg-orange-500 text-white p-3 rounded-xl shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      {/* Sidebar */}
      <aside
        className={`bg-white shadow-md h-screen md:static  left-0 transition-transform duration-300 ease-in-out flex flex-col
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Header */}
        <div className="bg-primary mt-2 py-2 px-5 mx-1.5 text-white rounded-full shadow-md">
          <div className="flex items-center gap-4 py-1">
            {/* Avatar */}
            <div className="relative">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-linear-to-br from-white/30 to-white/10 border border-white/30 flex items-center justify-center">
                {user?.image || user?.profile_photo ? (
                  <Image
                    src={user.image || user.profile_photo}
                    alt={user.name || "User"}
                    width={48}
                    height={48}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-bold text-white">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </span>
                )}
              </div>
              {/* Online indicator */}
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-primary rounded-full" />
            </div>

            {/* User Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-md font-semibold text-white truncate">
                {user?.name || "Vendor"}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] text-white/70 capitalize">
                  {user?.role || "seller"}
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
        <div className="flex gap-2 px-2 pt-1">
          {/* Total Orders */}
          <div className="relative flex-1 bg-white rounded-xl px-2 py-2 shadow hover:shadow-lg transition-shadow overflow-hidden">
            {/* Background Circle */}
            <div className="absolute -top-5 -right-5 w-13 h-13 bg-primary opacity-10 rounded-full" />

            {/* Icon & Content */}
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 text-red-600 shadow-md">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[8px] text-gray-500 font-semibold uppercase">
                  Total Orders
                </p>
                <p className="text-xl font-bold text-primary">{totalOrders}</p>
              </div>
            </div>
          </div>

          {/* Pending Orders */}
          <div className="relative flex-1 bg-white rounded-xl px-2 py-2 shadow hover:shadow-lg transition-shadow overflow-hidden">
            {/* Background Circle */}
            <div className="absolute -top-5 -right-5 w-13 h-13 bg-red-400 opacity-10 rounded-full" />

            {/* Icon & Content */}
            <div className="relative z-10 flex items-center gap-3">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-red-100 text-red-600 shadow-md">
                <Package className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[8px] text-gray-500 font-semibold uppercase">
                  Pending
                </p>
                <p className="text-xl font-bold text-primary">
                  {pendingOrders}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="text-xs uppercase font-semibold text-gray-400 px-3 ">
            Menu
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isDisabled =
              isRestrictedMode &&
              !allowedWhenRestricted.some((r) => item.href.startsWith(r));
            const active = isActive(item.href) && !isDisabled;

            if (isDisabled) {
              return (
                <div
                  key={item.href}
                  aria-disabled="true"
                  tabIndex={-1}
                  className="relative flex items-center justify-between gap-3 px-3 py-1 rounded-xl group transition-colors opacity-40 cursor-not-allowed grayscale pointer-events-none"
                >
                  <AnimatePresence>
                    {active && (
                      <motion.div
                        layoutId="seller-active-menu"
                        className="absolute inset-0 bg-primary rounded-xl"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      />
                    )}
                  </AnimatePresence>

                  <div className="relative z-10 flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg transition-colors duration-300 ${
                        active ? "bg-white/20 text-white" : "bg-gray-100"
                      }`}
                    >
                      <Icon
                        size={18}
                        className={active ? "text-white" : "text-gray-600"}
                      />
                    </div>
                    <span
                      className={`font-semibold ${active ? "text-white" : "text-gray-700"}`}
                    >
                      {item.label}
                    </span>
                  </div>

                  <div className="relative z-10 flex items-center gap-2">
                    {item.badge !== undefined && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? "bg-white/30 text-white" : "bg-red-100 text-primary"}`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {active && (
                      <ChevronRight className="text-white" size={18} />
                    )}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="relative flex items-center justify-between gap-3 px-3 py-1 rounded-xl group transition-colors"
              >
                <AnimatePresence>
                  {active && (
                    <motion.div
                      layoutId="seller-active-menu"
                      className="absolute inset-0 bg-primary rounded-xl"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  )}
                </AnimatePresence>

                <div className="relative z-10 flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg transition-colors duration-300 ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 group-hover:bg-primary/10 "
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
                    className={`font-semibold ${active ? "text-white" : "text-gray-700 group-hover:text-primary"}`}
                  >
                    {item.label}
                  </span>
                </div>

                <div className="relative z-10 flex items-center gap-2">
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${active ? "bg-white/30 text-white" : "bg-red-100 text-primary"}`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {active && <ChevronRight className="text-white" size={18} />}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50">
          <Link
            href="/support"
            className="flex items-center gap-3 bg-white p-3 rounded-xl shadow"
          >
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <HelpCircle className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Need Help?</p>
              <p className="text-xs text-gray-500">Contact Support</p>
            </div>
          </Link>
        </div>
      </aside>
    </>
  );
}
