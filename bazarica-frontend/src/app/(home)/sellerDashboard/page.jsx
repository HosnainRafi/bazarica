"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useGetVendorNotificationsQuery } from "../../../../redux/slices/notificationApi/notificationApi";
import { useGetVendorOrdersQuery } from "../../../../redux/slices/orderApi/orderApi";
import { useGetReportsQuery } from "../../../../redux/slices/reportApi/reportApi";
import { useSellerDashboardQuery } from "../../../../redux/slices/sellerApi/sellerApi";

const VENDOR_PENDING_STATUSES = [
  "pending",
  "pending_admin_approval",
  "pending_vendor_approval",
  "processing",
  "partially_accepted",
];

const formatVendorOrderStatus = (status) => {
  const labels = {
    pending: "Pending",
    pending_admin_approval: "Awaiting Bazarica Approval",
    pending_vendor_approval: "Awaiting Vendor Approval",
    accepted: "Confirmed",
    confirmed: "Confirmed",
    processing: "Processing",
    partially_accepted: "Processing",
    delivered: "Delivered",
    rejected: "Cancelled",
  };

  return labels[status] || "Pending";
};

export default function VendorDashboard() {
  const { data: session } = useSession();
  const vendorId = session?.user?.id;
  const { data: notificationData } = useGetVendorNotificationsQuery(
    { vendorId, limit: 5 },
    { skip: !vendorId },
  );
  const { data: vendorOrdersData } = useGetVendorOrdersQuery(vendorId, {
    skip: !vendorId,
  });
  const { data: reportsData } = useGetReportsQuery(
    {
      vendorEmail: session?.user?.email,
    },
    {
      skip: !session?.user?.email,
    },
  );
  const unreadNotifications = notificationData?.unreadCount || 0;

  const { data, isLoading, isError, error } = useSellerDashboardQuery(
    vendorId,
    {
      skip: !vendorId,
    },
  );

  // 🔹 Handle basic states
  if (!vendorId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-700 font-semibold">
          Please login as seller to view dashboard.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-600 animate-pulse">Loading your analytics…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-500 font-semibold">
          Failed to load dashboard:{" "}
          {error?.data?.message || "Something went wrong"}
        </p>
      </div>
    );
  }

  //  Data coming from sellerDashboard transformResponse
  const weeklyStats =
    data?.weeklyStats && data.weeklyStats.length
      ? data.weeklyStats
      : [20, 45, 60, 85, 55, 75, 95];

  const topProducts = data?.topProducts || [];
  const statusCounts = data?.statusCounts || {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  };
  const vendorOrders = Array.isArray(vendorOrdersData?.orders)
    ? vendorOrdersData.orders
    : [];
  const pendingOrders = vendorOrders.filter((order) =>
    VENDOR_PENDING_STATUSES.includes(order.status),
  ).length;
  const deliveredOrders = vendorOrders.filter(
    (order) => order.status === "delivered",
  ).length;
  const totalRevenue = vendorOrders
    .filter((order) => order.status === "delivered")
    .reduce(
      (sum, order) => sum + Number(order.vendorTotal || order.total || 0),
      0,
    );
  const activeReports = reportsData?.reports?.filter(
    (report) => report.status !== "resolved",
  ).length || 0;
  const recentOrders = [...vendorOrders]
    .sort((left, right) => {
      return new Date(right.createdAt) - new Date(left.createdAt);
    })
    .slice(0, 5);

  // --- CHART LOGIC ---
  const totalChartPoints = weeklyStats.length;
  const areaPoints = weeklyStats
    .map((value, index) => {
      const x = (index / (totalChartPoints - 1)) * 100;
      const y = 100 - value;
      return `${x},${y}`;
    })
    .join(" ");
  const svgAreaPath = `M0,100 L${areaPoints} L100,100 Z`;

  // Colors for top products bars
  const topColors = [
    "bg-red-500",
    "bg-teal-700",
    "bg-indigo-500",
    "bg-amber-500",
    "bg-purple-500",
  ];

  return (
    <div className="w-full max-w-8xl mx-auto space-y-12 p-6 md:p-10 bg-gray-50 min-h-screen font-sans">
      {/* ================= Header ================= */}
      <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 flex justify-between items-center sticky top-0 z-10 transition-all duration-300">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Analytics Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
            Welcome back,{" "}
            <span className="font-bold text-red-500">
              {session?.user?.name || "Seller"}
            </span>
            !
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* <button className="text-slate-500 p-2 rounded-full hover:bg-gray-100 transition-all">
            <SearchIcon className="w-6 h-6" />
          </button> */}
          <Link href={"/sellerDashboard/vendor/notifications"}>
            <button className="relative text-slate-500 p-2 rounded-full hover:bg-gray-100 transition-all">
              <BellIcon className="w-6 h-6" />
              {unreadNotifications > 0 ? (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center animate-pulse">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              ) : null}
            </button>
          </Link>
          <Link
            href="/sellerDashboard/vendor/my-product"
            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-red-500/30 transition-all active:scale-95 flex items-center gap-2"
          >
            <DownloadIcon className="w-4 h-4" />
            Update Products
          </Link>
        </div>
      </div>

      {/* ================= Stats Grid ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Revenue (Delivered)"
          value={`৳ ${totalRevenue.toLocaleString()}`}
          trend={`${deliveredOrders} delivered`}
          isPositive={true}
          icon={<WalletIcon className="w-6 h-6 text-red-500" />}
          iconBg="bg-red-50"
          accentColor="text-red-500"
        />
        <StatCard
          title="Open Orders"
          value={pendingOrders.toString()}
          trend={`${vendorOrders.length} total`}
          isPositive={pendingOrders === 0}
          icon={<ActivityIcon className="w-6 h-6 text-teal-700" />}
          iconBg="bg-teal-100"
          accentColor="text-teal-700"
        />
        <StatCard
          title="Total Products"
          value={statusCounts.total.toString()}
          trend={`${statusCounts.approved} approved`}
          isPositive={true}
          icon={<ShoppingBagIcon className="w-6 h-6 text-indigo-500" />}
          iconBg="bg-indigo-100"
          accentColor="text-indigo-500"
        />
        <StatCard
          title="Return & Exchange"
          value={activeReports.toString()}
          trend={`${unreadNotifications} unread alerts`}
          isPositive={activeReports === 0}
          icon={<DollarIcon className="w-6 h-6 text-amber-500" />}
          iconBg="bg-amber-100"
          accentColor="text-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/sellerDashboard/profile/edit-profile"
          className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 hover:shadow-xl transition-shadow"
        >
          <p className="text-sm font-semibold text-slate-900">Profile Update</p>
          <p className="text-sm text-slate-500 mt-2">
            Update your seller profile, store details, and pickup information.
          </p>
        </Link>
        <Link
          href="/sellerDashboard/vendor/add-product"
          className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 hover:shadow-xl transition-shadow"
        >
          <p className="text-sm font-semibold text-slate-900">Add Product</p>
          <p className="text-sm text-slate-500 mt-2">
            Create a new listing and publish it from your seller panel.
          </p>
        </Link>
        <Link
          href="/sellerDashboard/vendor/my-product"
          className="bg-white rounded-2xl border border-gray-100 shadow-lg p-5 hover:shadow-xl transition-shadow"
        >
          <p className="text-sm font-semibold text-slate-900">Product Update</p>
          <p className="text-sm text-slate-500 mt-2">
            Open your inventory and edit pricing, stock, delivery, and offers.
          </p>
        </Link>
      </div>

      {/* ================= 3-Column Layout ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CENTER: Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-xl text-slate-900">
                Product Activity
              </h3>
              <p className="text-sm text-slate-500">
                Product publishing activity from the last 7 days.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-4xl font-extrabold text-red-500">
                {statusCounts.approved}
              </span>
              <span className="text-sm font-semibold text-slate-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                approved
              </span>
            </div>
          </div>

          <div className="h-80 relative">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <defs>
                <linearGradient
                  id="areaGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FF6B6B" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#004D40" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {/* Area Fill */}
              <path d={svgAreaPath} fill="url(#areaGradient)" />

              {/* Line Stroke */}
              <path
                d={`M0,${100 - weeklyStats[0]} L${areaPoints
                  .split(" ")
                  .slice(1)
                  .map((p) => p.split(",").join(","))}`}
                fill="none"
                stroke="#FF6B6B"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* X-Axis Labels */}
            <div className="absolute inset-x-0 bottom-0 flex justify-between px-2 text-xs font-semibold text-slate-500 pt-3">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (day, index) => (
                  <span key={index} className="flex-1 text-center">
                    {day}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Top Products */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-8 shadow-xl border border-gray-100 flex flex-col">
          <h3 className="font-bold text-xl text-slate-900 mb-1">
            Top Products
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            Highest performers driving revenue.
          </p>

          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {topProducts.length === 0 && (
              <p className="text-sm text-slate-400">
                No products data available yet.
              </p>
            )}

            {topProducts.map((item, index) => (
              <TopProductItem
                key={item.id || index}
                name={item.name}
                units={item.sales}
                revenue={item.revenue.toLocaleString()}
                color={topColors[index] || "bg-gray-400"}
              />
            ))}
          </div>

          <Link
            href="/sellerDashboard/vendor/my-product"
            className="w-full mt-8 py-3 rounded-xl text-sm font-bold text-slate-900 bg-gray-100 hover:bg-gray-200 transition-all text-center"
          >
            View All Inventory
          </Link>
        </div>
      </div>

      {/* ================= Recent Orders ================= */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-xl text-slate-900">
              Recent Transactions
            </h3>
            <p className="text-sm text-slate-500">
              Monitor and manage latest customer orders.
            </p>
          </div>
          <Link
            href="/sellerDashboard/vendor/orders"
            className="text-sm font-bold text-red-600 bg-red-50 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
          >
            View All Orders
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-gray-50/70 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider">Order ID</th>
                <th className="px-6 py-4 font-bold tracking-wider">Product</th>
                <th className="px-6 py-4 font-bold tracking-wider">Customer</th>
                <th className="px-6 py-4 font-bold tracking-wider">Status</th>
                <th className="px-6 py-4 font-bold tracking-wider text-right">
                  Total Amount
                </th>
                <th className="px-6 py-4 font-bold tracking-wider text-center">
                  Open
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-sm text-slate-500"
                  >
                    No vendor orders available yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <TableRow
                    key={order._id}
                    id={`#${order._id?.slice(-6)}`}
                    product={
                      order.vendorItems?.length > 1
                        ? `${order.vendorItems?.[0]?.name || "Order item"} +${order.vendorItems.length - 1} more`
                        : order.vendorItems?.[0]?.name || "Order item"
                    }
                    customer={order.customer?.name || "Customer"}
                    status={formatVendorOrderStatus(order.status)}
                    amount={Number(order.vendorTotal || order.total || 0).toLocaleString()}
                    href="/sellerDashboard/vendor/orders"
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ================= Sub Components ================= */

function StatCard({
  title,
  value,
  subValue,
  trend,
  isPositive,
  icon,
  iconBg,
  accentColor,
}) {
  const trendClass = isPositive
    ? "text-green-600 bg-green-100"
    : "text-red-600 bg-red-100";

  return (
    <div
      className={`bg-white p-6 rounded-2xl shadow-xl transition-all duration-300 group ${
        accentColor ? accentColor.replace("text-", "border-l-4 border-") : ""
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <div
          className={`p-3 rounded-xl transition-colors ${iconBg} group-hover:shadow-md group-hover:scale-[1.05] duration-300`}
        >
          {icon}
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trendClass}`}
        >
          {isPositive ? "▲" : "▼"} {trend}
        </span>
      </div>
      <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">
        {title}
      </h4>
      <h2 className={`text-3xl font-extrabold text-slate-900`}>
        {value}
        <span className="text-xl opacity-70 font-medium">{subValue}</span>
      </h2>
    </div>
  );
}

function TopProductItem({ name, units, revenue, color }) {
  return (
    <div className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 p-3 rounded-xl transition-colors -mx-3">
      <div className="flex items-center gap-4">
        <div className={`w-3 h-10 rounded-full ${color}`} />
        <div>
          <p className="text-sm font-bold text-slate-800 group-hover:text-red-500 transition-colors">
            {name}
          </p>
          <p className="text-xs text-slate-400">{units} units sold</p>
        </div>
      </div>
      <div className="text-right">
        <span className="text-sm font-extrabold text-slate-900 block">
          ৳{revenue}
        </span>
        <span className="text-xs text-slate-400 font-medium">Revenue</span>
      </div>
    </div>
  );
}

function TableRow({ id, product, customer, status, amount, href }) {
  const statusConfig = {
    Pending: { color: "bg-amber-100 text-amber-700", icon: "⏳" },
    Processing: { color: "bg-blue-100 text-blue-700", icon: "⚙️" },
    Shipped: { color: "bg-indigo-100 text-indigo-700", icon: "🚚" },
    Delivered: { color: "bg-green-100 text-green-700", icon: "✅" },
    Cancelled: { color: "bg-red-50 text-red-600", icon: "❌" },
    Confirmed: { color: "bg-emerald-100 text-emerald-700", icon: "✔️" },
    "Awaiting Bazarica Approval": {
      color: "bg-amber-100 text-amber-700",
      icon: "⏳",
    },
    "Awaiting Vendor Approval": {
      color: "bg-sky-100 text-sky-700",
      icon: "🕒",
    },
  };

  const config = statusConfig[status] || statusConfig["Pending"];

  return (
    <tr className="hover:bg-red-50/50 transition-all duration-150 group">
      <td className="px-6 py-4 font-bold text-red-600 text-xs">{id}</td>
      <td className="px-6 py-4 font-semibold text-slate-800">{product}</td>
      <td className="px-6 py-4 text-slate-500">{customer}</td>
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${config.color} shadow-sm`}
        >
          <span>{config.icon}</span> {status}
        </span>
      </td>
      <td className="px-6 py-4 text-right font-extrabold text-slate-900">
        ৳ {amount}
      </td>
      <td className="px-6 py-4 text-center">
        <Link
          href={href || "/sellerDashboard/vendor/orders"}
          className="inline-flex text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100"
        >
          <InfoIcon className="w-5 h-5" />
        </Link>
      </td>
    </tr>
  );
}

/* ================= Icons ================= */

const ShoppingBagIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
    />
  </svg>
);

const WalletIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M18.81 18.81A7.962 7.962 0 0012 20a7.962 7.962 0 00-6.81-1.19"
    />
  </svg>
);

const ActivityIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
    />
  </svg>
);

const DollarIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m0 0l4 4m-4-4l-4 4m0 0V9a2 2 0 012-2h2"
    />
  </svg>
);

const DownloadIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
    />
  </svg>
);

const BellIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
    />
  </svg>
);

const SearchIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

const InfoIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
