"use client";

import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Coins,
  FileText,
  HandCoins,
  LayoutDashboard,
  LucideWallet2,
  Menu,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  ShoppingCart,
  User,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// Redux API Hooks
import {
  useDashboardMatrixQuery,
  useGetAdminAllProductsQuery,
  useGetUserReportsQuery,
} from "../../../../redux/slices/adminApi/adminApi";
import { useGetAdminCombosQuery } from "../../../../redux/slices/comboApi/comboApi";
import { useGetSellersRequestQuery } from "../../../../redux/slices/sellerApi/sellerApi";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // all data fetch
  const { data: allProducts } = useGetAdminAllProductsQuery();
  const { data: dashboardData } = useDashboardMatrixQuery();
  const { data: sellerRequests } = useGetSellersRequestQuery();
  const { data: comboOffers } = useGetAdminCombosQuery();

  // user report data
  const { data: reportsData } = useGetUserReportsQuery();
  const reports = reportsData?.reports || [];

  // 2.pending count calculation

  // product count (approved false)
  const pendingProductsCount =
    allProducts?.filter((p) => !p.approved).length || 0;

  //flashsale count
  const pendingFlashSalesCount =
    allProducts?.filter((p) => p.status === "flashSaleRequest").length || 0;
  const pendingComboCount =
    comboOffers?.filter((combo) => combo.latestRequest?.status === "pending")
      .length || 0;

  // shop request count
  const pendingShopsCount =
    sellerRequests?.filter((req) => req.status === "pending").length || 0;

  // order count
  const pendingOrdersCount = dashboardData?.pendingOrders || 0;

  // user report count
  const pendingUserReportsCount =
    reports.filter((r) => r.status !== "resolved").length || 0;

  const links = [
    { href: "/adminDashboard", label: "Overview", icon: LayoutDashboard },
    {
      href: "/adminDashboard/Requests",
      label: "Shop Requests",
      icon: FileText,
      count: pendingShopsCount,
    },
    {
      href: "/adminDashboard/Paymenet-requsts",
      label: "Payment Requests",
      icon: Coins,
      // count: pendingShopsCount
    },

    {
      href: "/adminDashboard/products",
      label: "Products",
      icon: Package,
      count: pendingProductsCount,
    },
    {
      href: "/adminDashboard/orders",
      label: "Orders",
      icon: ShoppingCart,
      count: pendingOrdersCount,
    },
    {
      href: "/adminDashboard/finance",
      label: "finance",
      icon: LucideWallet2,
    },
    {
      href: "/adminDashboard/invoices",
      label: "Invoices",
      icon: FileText,
    },
    {
      href: "/adminDashboard/falash-sale",
      label: "Flash Sale",
      icon: HandCoins,
      count: pendingFlashSalesCount,
    },
    {
      href: "/adminDashboard/combo-offers",
      label: "Combo Offers",
      icon: Boxes,
      count: pendingComboCount,
    },
    { href: "/adminDashboard/users", label: "Users", icon: Users },
    { href: "/adminDashboard/reports", label: "Reports", icon: BarChart3 },
    {
      href: "/adminDashboard/userReports",
      label: "User Reports",
      icon: AlertTriangle,
      count: pendingUserReportsCount,
    },
    { href: "/adminDashboard/profile", label: "My Profile", icon: User },
    { href: "/adminDashboard/settings", label: "Settings", icon: Settings },
  ];

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-linear-to-r from-red-400 to-red-500 text-white rounded-xl shadow-xl hover:shadow-2xl transition-all"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-60 bg-white shadow-xl transition-transform duration-300 ease-in-out z-40 flex flex-col
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Header */}
        <div className="bg-linear-to-r from-primary to-red-500 px-4 py-4 flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <Link
            href="/"
            className="text-lg font-bold text-white"
            onClick={closeSidebar}
          >
            Bazarica Admin
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isOverview = link.href === "/adminDashboard";
            const active = isOverview
              ? pathname === link.href
              : pathname === link.href || pathname?.startsWith(link.href + "/");

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeSidebar}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-linear-to-r from-primary to-red-500 text-white shadow-lg"
                    : "text-gray-700 hover:bg-primary/10 hover:text-primary"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    size={18}
                    className={active ? "text-white" : "text-gray-500"}
                  />
                  {link.label}
                </div>

                {/* Badge for Pending Counts */}
                {link.count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      active
                        ? "bg-white text-primary"
                        : "bg-primary text-white shadow-sm"
                    }`}
                  >
                    {link.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Add Product Button */}
        <div className="p-3 border-t border-gray-100">
          <button
            className="w-full flex items-center justify-center gap-2 bg-linear-to-r from-primary to-red-500 text-white py-2.5 rounded-lg hover:shadow-lg transition-all font-semibold text-sm"
            onClick={() => {
              window.location.assign("/adminDashboard/Addproducts");
              closeSidebar();
            }}
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </aside>
    </>
  );
}
