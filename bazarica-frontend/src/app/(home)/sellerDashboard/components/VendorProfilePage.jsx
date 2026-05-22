"use client";

import { useEffect, useState } from "react";
import axios from "axios";


export default function VendorProfilePage({session}) {
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
console.log(session)
  // TODO: dynamically replace this with logged-in user's email from auth context
  const loggedInEmail = session?.user?.email


  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const res = await axios.get("/api/auth/register"); // your GET all users route
        const allUsers = res.data;

        // find the currently logged-in vendor
        const seller = allUsers.find(
          (u) => u.email === loggedInEmail && u.role === "seller"
        );

        if (seller) setVendor(seller);
      } catch (err) {
        console.error("Error fetching vendor:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [loggedInEmail]);

  if (loading) return <p className="text-center mt-10">Loading vendor profile...</p>;
  if (!vendor)
    return (
      <p className="text-center mt-10 text-gray-600">
        No vendor profile found or you&apos;re not a seller.
      </p>
    );

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-md mt-10">
      <h1 className="text-3xl font-bold text-center mb-6 text-[#FD5B1D]">
        Vendor Profile
      </h1>

      <div className="flex flex-col items-center gap-4">
        <img
          src={vendor.profilePic || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"}
          alt={vendor.name}
          className="w-32 h-32 rounded-full object-cover border"
        />

        <h2 className="text-xl font-semibold">{vendor.name}</h2>
        <p className="text-gray-600">{vendor.email}</p>
        <p className="text-sm text-gray-500">
          Joined on {new Date(vendor.createdAt).toLocaleDateString()}
        </p>

        <div className="w-full mt-6 border-t pt-4 text-sm text-gray-700">
          <p>
            <strong>Role:</strong> {vendor.role}
          </p>
          <p>
            <strong>Vendor ID:</strong> {vendor._id}
          </p>
          <p>
            <strong>Status:</strong> Active
          </p>
        </div>

        <div className="mt-6 flex gap-4">
          <button className="bg-[#FD5B1D] hover:bg-[#e14b10] text-white px-6 py-2 rounded-md transition">
            Edit Profile
          </button>
          <button className="border border-gray-300 px-6 py-2 rounded-md hover:bg-gray-100">
            View My Products
          </button>
        </div>
      </div>
    </div>
  );
}
