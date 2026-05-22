"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import {
  Store,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Eye,
  Mail,
  Building2,
  Phone,
  MapPin,
  FileText,
  Briefcase,
  User,
  Filter,
  ArrowUpRight
} from "lucide-react";

import RequestModal from "./RequestModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetSellersRequestQuery, useUpdateSellerRequestMutation } from "../../../../redux/slices/sellerApi/sellerApi";


export default function SellerRequestsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const {
    data: requests = [],
    isLoading,
    isError,
    refetch
  } = useGetSellersRequestQuery();
   console.log("Seller Requests:", requests);


  const [updateSeller] = useUpdateSellerRequestMutation();

  const handleAction = async (id, status) => {
    try {
      
      if (status !== "approved") {
        await updateSeller({
          id,
          data: { status },
        }).unwrap();
        Swal.fire({
          icon: 'success',
          title: `Request ${status === 'rejected' ? 'Rejected' : 'Updated'}`,
          showConfirmButton: false,
          timer: 1500
        });
        return;
      }

      const seller = requests.find((r) => r._id === id);
      const storeData = {
        name: seller.companyName || seller.fullName,
        contact_name: seller.companyName || seller.fullName,
        contact_number: seller.phone || "",
        secondary_contact:seller.phone || "",
        otp_number:seller.phone || "",
        address: seller.address || "",
        city_id: parseInt(seller.city_id),
        zone_id: parseInt(seller.zone_id),
        area_id: parseInt(seller.area_id),
      };

      const response = await fetch("/api/pathao", {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        action: "createStore", 
        payload: storeData 
      })
      });

      const pathaoData = await response.json();

      if (!response.ok) {
        throw new Error(" pathao store creation failed");
      }

      await updateSeller({
        id,
        data: {
          status: "approved",
          courier: {
            provider: "pathao",
            // storeId: redxData.id,
            store_name: pathaoData.store_name,
            areaId: pathaoData.area_id,
            areaName: pathaoData.area_name,
            createdAt: new Date().toISOString(),
          }
        }
      }).unwrap();

      Swal.fire("Approved!", "Seller approved & pathao store synced.", "success");

    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Action failed. Please try again.", "error");
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch =
      req.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.companyName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === "all" || req.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const statusCounts = {
    all: requests.length,
    pending: requests.filter(r => r.status === "pending").length,
    approved: requests.filter(r => r.status === "approved").length,
    rejected: requests.filter(r => r.status === "rejected").length,
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const n = name.trim().split(" ");
    return n.length < 2 ? n[0][0].toUpperCase() : n[0][0].toUpperCase() + n[1][0].toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <div className="relative w-20 h-20">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-red-100 rounded-full"></div>
          <div className="absolute top-0 left-0 w-full h-full border-4 border-primary border-t-transparent animate-spin rounded-full"></div>
        </div>
        <p className="mt-4 text-gray-500 font-medium animate-pulse">Fetching Requests...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 bg-gray-50/50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2  rounded-lg">
              <Store className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Seller Requests</h1>
          </div>
          <p className="text-gray-500 text-sm">Manage and review merchant applications for your platform.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute top-1/2 left-3 transform -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search merchants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-[280px] bg-white border-gray-200 focus:ring-red-500 rounded-xl shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {[
          { id: "all", label: "Total", icon: Briefcase, color: "blue" },
          { id: "pending", label: "Pending", icon: Clock, color: "amber" },
          { id: "approved", label: "Approved", icon: CheckCircle, color: "emerald" },
          { id: "rejected", label: "Rejected", icon: XCircle, color: "rose" },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setFilterStatus(item.id)}
            className={`relative overflow-hidden px-4 py-2 rounded-2xl border transition-all duration-300 ${
              filterStatus === item.id 
              ? "bg-white border-primary shadow-lg ring-1 ring-red-500" 
              : "bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-red-200"
            }`}
          >
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${filterStatus === item.id ? "text-primary" : "text-gray-400"}`}>
                  {item.label}
                </p>
                <p className="text-xl font-black text-gray-900 mt-1">{statusCounts[item.id]}</p>
              </div>
              <item.icon className={`w-5 h-5 ${filterStatus === item.id ? "text-primary" : "text-gray-200"}`} />
            </div>
          </button>
        ))}
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Merchant Info</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Business Details</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredRequests.length > 0 ? (
                filteredRequests.map((req) => (
                  <tr key={req._id} className="hover:bg-red-50/30 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold shadow-md shadow-red-200">
                          {getInitials(req.fullName)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{req.fullName}</p>
                          <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                            <Mail className="w-3 h-3" />
                            {req.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 font-semibold text-gray-700">
                          <Building2 className="w-3.5 h-3.5 text-primary" />
                          {req.companyName}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{req.businessType}</span>
                          {req.phone && <span>• {req.phone}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase ${
                          req.status === "pending"
                            ? "bg-amber-100 text-amber-700 ring-1 ring-amber-200"
                            : req.status === "approved"
                            ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-rose-100 text-rose-700 ring-1 ring-rose-200"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          req.status === "pending" ? "bg-amber-500" : req.status === "approved" ? "bg-emerald-500" : "bg-rose-500"
                        }`} />
                        {req.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => { setSelectedRequest(req); setShowModal(true); }}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="View Details"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        
                        {req.status === "pending" ? (
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAction(req._id, "approved")}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white h-8 px-4 rounded-lg text-xs font-bold shadow-sm shadow-emerald-200"
                            >
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleAction(req._id, "rejected")}
                              variant="outline"
                              className="border-rose-200 text-rose-600 hover:bg-rose-50 h-8 px-4 rounded-lg text-xs font-bold"
                            >
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center text-gray-400 text-[11px] font-medium italic">
                            Processed
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <FileText className="w-12 h-12 mb-3 opacity-20" />
                      <p className="text-lg font-medium">No results found</p>
                      <p className="text-sm">Try adjusting your search or filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RequestModal 
        open={showModal} 
        onClose={() => setShowModal(false)} 
        request={selectedRequest} 
      />
    </div>
  );
}