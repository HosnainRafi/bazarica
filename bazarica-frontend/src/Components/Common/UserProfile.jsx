"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useGetFavoritesQuery } from "../../../redux/api/favoriteApi";
import { useDashboardMatrixQuery } from "../../../redux/slices/adminApi/adminApi";
import { useGetMyOrderQuery } from "../../../redux/slices/orderApi/orderApi";
import { useGetReportsQuery } from "../../../redux/slices/reportApi/reportApi";
import { useSellerDashboardQuery } from "../../../redux/slices/sellerApi/sellerApi";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Shield,
  Award,
  Activity,
  Users,
  IdCard
} from "lucide-react";
import UserProfileSkeleton from "./UserProfileSkeleton";

const USER_PENDING_STATUSES = [
  "pending",
  "pending_admin_approval",
  "pending_vendor_approval",
  "processing",
  "partially_accepted",
];

const UserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { data: session } = useSession();
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("/api/auth/user/update");
        setUser(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch user:", err);
        setError("Unauthorized or failed to fetch user");
        setLoading(false);
      }
    };

    fetchUser();
  }, []);
  
  const role = user?.role || session?.user?.role || "user";
    const vendorId = session?.user?.id;
    const userEmail = session?.user?.email;

    const { data: adminSummary } = useDashboardMatrixQuery(undefined, {
      skip: role !== "admin",
    });
    const { data: sellerSummary } = useSellerDashboardQuery(vendorId, {
      skip: role !== "seller" || !vendorId,
    });
    const { data: userOrdersData } = useGetMyOrderQuery(userEmail, {
      skip: role !== "user" || !userEmail,
    });
    const { data: favoritesData } = useGetFavoritesQuery(
      { userEmail },
      {
        skip: role !== "user" || !userEmail,
      },
    );
    const reportParams =
      role === "seller"
        ? { vendorEmail: userEmail }
        : role === "admin"
          ? {}
          : { userEmail };
    const { data: reportsData } = useGetReportsQuery(reportParams, {
      skip: role !== "admin" && !userEmail,
    });

  const editProfileRoute =
    role === "seller"
      ? "/sellerDashboard/profile/edit-profile"
      : role === "admin"
        ? "/adminDashboard/profile/edit-profile"
        : "/user-dashboard/profile/edit-profile";

  if (loading) {
  return <UserProfileSkeleton />;
}


  if (error) {
    return (
      <div className="min-h-screen  flex items-center justify-center p-4">
        <div className="bg-white md:rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Access Error</h3>
          <p className="text-red-600 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  const mobile = user?.phone || "Not provided";
  const location = user?.location || "Not specified";
  const pickupLocation = [user?.city_name, user?.zone_name, user?.area_name]
    .filter(Boolean)
    .join(", ") || "Not specified";

  const gender = user?.gender || "Not specified";
  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Not available";
  const userOrders = userOrdersData?.orders || [];
  const favoriteCount = favoritesData?.favorites?.length || 0;
  const reportsCount = reportsData?.reports?.length || 0;
  const pendingUserOrders = userOrders.filter((order) =>
    USER_PENDING_STATUSES.includes(order.status),
  ).length;
  const completedUserOrders = userOrders.filter(
    (order) => order.status === "delivered",
  ).length;

  const summaryCards =
    role === "admin"
      ? [
          {
            title: "Total Orders",
            value: adminSummary?.totalOrders || 0,
            icon: <Award className="w-6 h-6 text-primary" />,
            color: "red",
          },
          {
            title: "Pending Orders",
            value: adminSummary?.pendingOrders || 0,
            icon: <Activity className="w-6 h-6 text-yellow-500" />,
            color: "yellow",
          },
          {
            title: "Total Users",
            value: adminSummary?.totalUsers || 0,
            icon: <Users className="w-6 h-6 text-green-500" />,
            color: "green",
          },
          {
            title: "Total Products",
            value: adminSummary?.totalProducts || 0,
            icon: <Shield className="w-6 h-6 text-blue-500" />,
            color: "blue",
          },
        ]
      : role === "seller"
        ? [
            {
              title: "Total Products",
              value: sellerSummary?.statusCounts?.total || 0,
              icon: <Award className="w-6 h-6 text-primary" />,
              color: "red",
            },
            {
              title: "Pending Review",
              value: sellerSummary?.statusCounts?.pending || 0,
              icon: <Activity className="w-6 h-6 text-yellow-500" />,
              color: "yellow",
            },
            {
              title: "Approved",
              value: sellerSummary?.statusCounts?.approved || 0,
              icon: <Shield className="w-6 h-6 text-green-500" />,
              color: "green",
            },
            {
              title: "Return Requests",
              value: reportsCount,
              icon: <Users className="w-6 h-6 text-blue-500" />,
              color: "blue",
            },
          ]
        : [
            {
              title: "Total Orders",
              value: userOrders.length,
              icon: <Award className="w-6 h-6 text-primary" />,
              color: "red",
            },
            {
              title: "Pending Orders",
              value: pendingUserOrders,
              icon: <Activity className="w-6 h-6 text-yellow-500" />,
              color: "yellow",
            },
            {
              title: "Delivered",
              value: completedUserOrders,
              icon: <Shield className="w-6 h-6 text-green-500" />,
              color: "green",
            },
            {
              title: "Wishlist Items",
              value: favoriteCount,
              icon: <Users className="w-6 h-6 text-blue-500" />,
              color: "blue",
            },
          ];
  const quickStats = summaryCards.slice(0, 2);
  const activityHeading = role === "user" ? "Account Activity" : "Overview";

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "seller":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  const getRoleIcon = (role) => {
    switch (role?.toLowerCase()) {
      case "admin":
        return <Shield className="w-4 h-4" />;
      case "seller":
        return <Award className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen  pb-10">
      <div className="">
        {/* Header Card with Gradient Banner */}
        <div className="bg-white md:rounded-2xl md:shadow-sm overflow-hidden md:mb-3">
          {/* Banner */}
          <div className="relative h-25 md:h-35 bg-linear-to-r from-primary via-red-500 to-primary">
            {/* Decorative Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-54 h-54 bg-white rounded-full -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-38 h-38 bg-white rounded-full translate-y-2 -translate-x-1/2"></div>
            </div>

            {/* Edit Button */}
            <div className="absolute top-4 md:top-6 right-6 z-10">
              <Link href={editProfileRoute}>
                <Button className="bg-white/20 backdrop-blur-md border-2 border-white/40 text-white hover:bg-white hover:text-primary transition-all duration-300 shadow-lg">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
            </div>

            {/* Avatar */}
            <div className="absolute -bottom-10 md:-bottom-16 left-8">
              <div className="relative">
                <Avatar className="w-25 h-25 md:w-32 md:h-32 border-4 border-white shadow-2xl ring-4 ring-red-100">
                  <AvatarImage src={user?.profile_photo} className="object-cover" />
                  <AvatarFallback className="bg-primary text-white text-4xl font-bold">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-white"></div>
              </div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="md:pt-20 pt-13 px-8 ">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {user?.name}
                </h1>
                <div className="flex items-center gap-3">
                  <Badge
                    className={`${getRoleColor(
                      role
                    )} border font-semibold px-3 py-1 flex items-center gap-1.5`}
                  >
                    {getRoleIcon(role)}
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </Badge>
                  <Badge className="bg-gray-100 text-gray-700 border-gray-200 border px-3 py-1 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    Joined {joinDate}
                  </Badge>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="hidden md:flex items-center gap-4 mt-4 md:mt-0">
                {quickStats.map((stat) => (
                  <div
                    key={stat.title}
                    className={`text-center px-4 py-2 rounded-xl border ${
                      stat.color === "red"
                        ? "bg-red-50 border-red-200"
                        : "bg-blue-50 border-blue-200"
                    }`}
                  >
                    <p
                      className={`text-2xl font-bold ${
                        stat.color === "red" ? "text-primary" : "text-blue-600"
                      }`}
                    >
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-600">{stat.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-4 ">
          {/* Personal Information */}
          <div className="bg-white md:rounded-2xl md:shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-3 md:mb-6">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                Personal Information
              </h2>
            </div>

            <div className=" md:space-y-4">
              <InfoItem
                icon={<User className="w-5 h-5 text-gray-400" />}
                label="Full Name"
                value={user?.name}
              />
              {
                role === "seller" && (
                   <InfoItem
                icon={<User className="w-5 h-5 text-gray-400" />}
                label="Store ID"
                value={user?.storeId}
              />

                )
              }
             
              <InfoItem
                icon={<Mail className="w-5 h-5 text-gray-400" />}
                label="Email Address"
                value={user?.email}
              />
              <InfoItem
                icon={<Users className="w-5 h-5 text-gray-400" />}
                label="Gender"
                value={gender}
              />
              
              <InfoItem
                icon={<IdCard className="w-5 h-5 text-gray-400" />}
                label="My Id Number"
                value={session?.user?.id}
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white md:rounded-2xl md:shadow-sm  border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-3 md:mb-6">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Phone className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">
                Contact Details
              </h2>
            </div>

            <div className="md:space-y-4">
              <InfoItem
                icon={<Phone className="w-5 h-5 text-gray-400" />}
                label="Mobile Number"
                value={mobile}
              />
              <InfoItem
                icon={<MapPin className="w-5 h-5 text-gray-400" />}
                label="Location"
                value={location}
              />
              {
                role === "seller" && (
                    <InfoItem
                icon={<MapPin className="w-5 h-5 text-gray-400" />}
                label="Pickup Location"
                value={pickupLocation}
              />
                )
                    
                
              }
              
              <InfoItem
                icon={<Activity className="w-5 h-5 text-gray-400" />}
                label="Account Status"
               value={
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                <span className="w-2 h-2 bg-green-500 rounded-full inline-block"></span>
                  Active
            </span>
               }

              />
            </div>
          </div>
        </div>

        {/* Activity Summary */}
        <div className="bg-white md:rounded-2xl shadow-sm border border-gray-100 px-6 pt-6 pb-8 md:px-6 md:pt-6 md:pb-6  md:mt-3 ">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {activityHeading}
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {summaryCards.map((card) => (
              <ActivityCard
                key={card.title}
                title={card.title}
                value={card.value}
                icon={card.icon}
                color={card.color}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className="text-sm font-semibold text-gray-900 wrap-break-word">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function ActivityCard({ title, value, icon, color }) {
  const colorClasses = {
    red: "bg-red-50 border-red-200",
    yellow: "bg-yellow-50 border-yellow-200",
    green: "bg-green-50 border-green-200",
    blue: "bg-blue-50 border-blue-200",
  };

  return (
    <div
      className={`${colorClasses[color]} border rounded-xl p-4 hover:shadow-md transition-shadow`}
    >
      <div className="flex items-center justify-between mb-2">
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-xs text-gray-600">{title}</p>
    </div>
  );
}