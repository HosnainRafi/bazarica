"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShoppingCart,
  Store,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";

import {
  useDashboardMatrixQuery,
  useGetUserReportsQuery,
} from "../../../redux/slices/adminApi/adminApi";
import withAuth from "../../hoc/withRole";

const AdminDashboard = () => {
  const [userCounts, setUserCounts] = useState({
    customers: 0,
    sellers: 0,
    admins: 0,
  });
  const {
    data,
    isLoading,
    isError
  } = useDashboardMatrixQuery();
  const { data: reportData } = useGetUserReportsQuery();

  useEffect(() => {
    let isMounted = true;

    const fetchUserCounts = async () => {
      try {
        const response = await axios.get("/api/auth/register");
        const users = Array.isArray(response.data) ? response.data : [];

        if (!isMounted) {
          return;
        }

        setUserCounts({
          customers: users.filter((user) => user.role === "user").length,
          sellers: users.filter((user) => user.role === "seller").length,
          admins: users.filter((user) => user.role === "admin").length,
        });
      } catch {
        if (isMounted) {
          setUserCounts({ customers: 0, sellers: 0, admins: 0 });
        }
      }
    };

    fetchUserCounts();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br from-orange-50 to-white">
        <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xl font-semibold text-gray-700">Loading dashboard...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500 text-xl">
        Error loading dashboard data. Please try again later.
      </div>
    );
  }

  const reports = reportData?.reports || [];
  const openReportsCount = reports.filter(
    (report) => report.status !== "resolved",
  ).length;
  const quickLinks = [
    {
      href: "/adminDashboard/users",
      title: "Customer Profiles",
      description: "Open customer and seller records, update profiles, and manage roles.",
      icon: Users,
    },
    {
      href: "/adminDashboard/products",
      title: "Product Updates",
      description: "Review catalogue changes, approvals, and vendor product updates.",
      icon: Package,
    },
    {
      href: "/adminDashboard/orders",
      title: "Order Control",
      description: "Check Bazarica approvals, vendor approvals, and delivery progress.",
      icon: ShoppingCart,
    },
    {
      href: "/adminDashboard/userReports",
      title: "Return & Exchange",
      description: "Track open customer cases and move pending requests to resolution.",
      icon: AlertTriangle,
    },
  ];

  const statsCards = [
    {
      title: "Total Revenue",
      value: `৳${data.totalRevenue?.toLocaleString() || 0}`,
      change: "+12.5%",
      isPositive: true,
      icon: DollarSign,
      color: "from-green-500 to-green-600"
    },
    {
      title: "Total Orders",
      value: data.totalOrders,
      change: "+8.2%",
      isPositive: true,
      icon: ShoppingCart,
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Total Users",
      value: data.totalUsers,
      change: "+5.4%",
      isPositive: true,
      icon: Users,
      color: "from-purple-500 to-purple-600"
    },
    {
      title: "Total Products",
      value: data.totalProducts,
      change: "-2.1%",
      isPositive: false,
      icon: Package,
      color: "from-orange-500 to-orange-600"
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "cancelled":
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case "completed":
        return "bg-green-100 border-green-200";
      case "cancelled":
        return "bg-red-100 border-red-200";
      default:
        return "bg-yellow-100 border-yellow-200";
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-orange-50 via-white to-orange-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here&apos;s what&apos;s happening today.</p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-xl shadow-md border border-gray-100">
            <Activity className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-xs text-gray-600">Last Updated</p>
              <p className="text-sm font-semibold text-gray-900">{new Date().toLocaleTimeString()}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-linear-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${stat.isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {stat.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.change}
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              label: "Pending Orders",
              count: data.pendingOrders,
              Icon: Clock,
              bgFrom: "from-yellow-50",
              textColor: "text-yellow-800",
              countColor: "text-yellow-900"
            },
            {
              label: "Completed",
              count: data.completedOrders,
              Icon: CheckCircle,
              bgFrom: "from-green-50",
              textColor: "text-green-800",
              countColor: "text-green-900"
            },
            {
              label: "Success Rate",
              count: `${data.successRate}%`,
              Icon: TrendingUp,
              bgFrom: "from-blue-50",
              textColor: "text-blue-800",
              countColor: "text-blue-900"
            }
          ].map((item, i) => (
            <div key={i} className={`bg-linear-to-br ${item.bgFrom} to-white rounded-2xl shadow-lg border p-6`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className={`text-sm ${item.textColor} font-medium mb-1`}>{item.label}</p>
                  <p className={`text-4xl font-bold ${item.countColor}`}>{item.count}</p>
                </div>
                <item.Icon className={`w-12 h-12 ${item.textColor}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">All Data Overview</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Jump directly into the admin areas used for profile updates, customer data, and product review.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-2xl border border-gray-100 p-5 hover:border-orange-300 hover:shadow-md transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-orange-600" />
                    </div>
                    <p className="text-base font-semibold text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-600 mt-2">{item.description}</p>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900">Operational Snapshot</h2>
            <div className="space-y-4 mt-5">
              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-blue-800 font-medium">Customers</p>
                    <p className="text-3xl font-bold text-blue-900 mt-1">{userCounts.customers}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-700" />
                </div>
              </div>
              <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-orange-800 font-medium">Sellers</p>
                    <p className="text-3xl font-bold text-orange-900 mt-1">{userCounts.sellers}</p>
                  </div>
                  <Store className="w-8 h-8 text-orange-700" />
                </div>
              </div>
              <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-purple-800 font-medium">Admins</p>
                    <p className="text-3xl font-bold text-purple-900 mt-1">{userCounts.admins}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-purple-700" />
                </div>
              </div>
              <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4">
                <p className="text-sm text-yellow-800 font-medium">Pending Orders</p>
                <p className="text-3xl font-bold text-yellow-900 mt-1">{data.pendingOrders}</p>
              </div>
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
                <p className="text-sm text-green-800 font-medium">Completed Orders</p>
                <p className="text-3xl font-bold text-green-900 mt-1">{data.completedOrders}</p>
              </div>
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-800 font-medium">Open Return & Exchange</p>
                <p className="text-3xl font-bold text-red-900 mt-1">{openReportsCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Orders & Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-linear-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Recent Orders
              </h2>
              <span className="text-sm text-orange-100">Last 5</span>
            </div>
            <div className="divide-y divide-gray-100">
              {data.recentOrders?.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No recent orders</p>
              ) : (
                data.recentOrders.map((order) => (
                  <div key={order._id} className="p-4 hover:bg-orange-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-linear-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
                          {order.customer?.name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{order.customer?.name || "N/A"}</p>
                          <p className="text-xs text-gray-500">Order #{order._id?.slice(-6)}</p>
                        </div>
                      </div>
                      <span className="font-bold text-orange-600">৳{order.total || order.totalCost}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded-full font-semibold ${order.status?.toLowerCase() === "pending" ? "bg-yellow-100 text-yellow-700" :
                          order.status?.toLowerCase() === "delivered" ? "bg-green-100 text-green-700" :
                            order.status?.toLowerCase() === "cancelled" ? "bg-red-100 text-red-700" :
                              "bg-blue-100 text-blue-700"
                        }`}>
                        {order.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-linear-to-r from-orange-500 to-orange-600 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Recent Activities
              </h2>
              <span className="text-sm text-orange-100">Live Feed</span>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {data.recentActivities?.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No recent activities</p>
              ) : (
                data.recentActivities.map((activity) => (
                  <div key={activity.id} className={`p-4 border-l-4 ${getActivityColor(activity.type)} transition-all`}>
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{getActivityIcon(activity.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{activity.message}</p>
                        <p className="text-xs text-gray-600 mt-1">Customer: {activity.customer}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-500">{activity.time}</span>
                          <span className="text-xs font-bold text-orange-600">৳{activity.amount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default withAuth (AdminDashboard);