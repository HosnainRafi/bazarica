"use client";
import React, { useState } from "react";
import {
  useGetVendorAllPaymentRequestQuery,
  useUpdateWithdrawStatusMutation,
} from "../../../../redux/slices/vendor-wallet/wallet";
import {
  Check,
  X,
  Eye,
  Loader2,
  Banknote,
  CreditCard,
  User,
  Calendar,
  Hash,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-hot-toast";

export default function PaymentRequest() {
  const { data: requests, isLoading } = useGetVendorAllPaymentRequestQuery();
  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateWithdrawStatusMutation();

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  //console.log(requests)

  // স্ট্যাটাস আপডেট হ্যান্ডলার
  const handleStatusUpdate = async (id, status, reason = "") => {
    try {
      await updateStatus({ id, status, reason }).unwrap();
      toast.success(`Request ${status} successfully!`);
      setShowRejectModal(false);
      setRejectReason("");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update status");
    }
  };
  //console.log(requests)

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary mb-4" size={40} />
        <p className="text-gray-500 font-bold animate-pulse">
          Loading Requests...
        </p>
      </div>
    );

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      {/* হেডার সেকশন */}
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tighter">
            Withdrawals
          </h1>
          <p className="text-xs md:text-sm text-gray-500 font-bold uppercase tracking-widest mt-1">
            Vendor Payout Management
          </p>
        </div>
        <div className="hidden md:block bg-white px-4 py-2 rounded-2xl border font-bold text-xs text-gray-400">
          Total Requests: {requests?.data?.length || 0}
        </div>
      </div>

      {/* --- Desktop View: Table --- */}
      <div className="hidden md:block bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr>
              <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Vendor ID
              </th>
              <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Amount Detail
              </th>
              <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Method
              </th>
              <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                Status
              </th>
              <th className="p-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {requests?.data?.map((req) => (
              <tr
                key={req._id}
                className="hover:bg-gray-50/30 transition-all group"
              >
                <td className="p-6">
                  <p className="font-bold text-gray-800 text-sm italic">
                    #{req.vendorId.slice(-8)}
                  </p>
                  <p className="text-[10px] text-gray-400 font-medium">
                    {new Date(req.requestDate).toLocaleDateString()}
                  </p>
                </td>
                <td className="p-6">
                  <p className="text-sm font-black text-gray-800">
                    ৳{req.requestAmount}
                  </p>
                  <p className="text-[10px] text-green-600 font-bold">
                    Net: ৳{req.payableAmount}
                  </p>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-2">
                    {req.methodType === "bkash" ? (
                      <CreditCard size={14} className="text-pink-500" />
                    ) : (
                      <Banknote size={14} className="text-blue-500" />
                    )}
                    <span className="text-[10px] font-black uppercase text-gray-600">
                      {req.methodType}
                    </span>
                  </div>
                </td>
                <td className="p-6">
                  <span
                    className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                      req.status === "pending"
                        ? "bg-orange-100 text-orange-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    {req.status}
                  </span>
                </td>
                <td className="p-6">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedRequest(req);
                        setShowDetailsModal(true);
                      }}
                      className="p-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-900 hover:text-white transition-all"
                    >
                      <Eye size={18} />
                    </button>
                    {req.status === "pending" && (
                      <>
                        <button
                          onClick={() =>
                            handleStatusUpdate(req._id, "approved")
                          }
                          className="p-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 shadow-lg shadow-green-100"
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setShowRejectModal(true);
                          }}
                          className="p-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 shadow-lg shadow-red-100"
                        >
                          <X size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- Mobile View: Cards --- */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {requests?.data?.map((req) => (
          <div
            key={req._id}
            className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4"
          >
            <div className="flex justify-between items-start">
              <p className="text-xs font-black text-gray-400 uppercase italic">
                #{req.vendorId.slice(-10)}
              </p>
              <span
                className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                  req.status === "pending"
                    ? "bg-orange-100 text-orange-600"
                    : "bg-green-100 text-green-600"
                }`}
              >
                {req.status}
              </span>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase">
                  Payable Amount
                </p>
                <p className="text-xl font-black text-gray-900">
                  ৳{req.payableAmount}
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedRequest(req);
                  setShowDetailsModal(true);
                }}
                className="flex items-center gap-1 text-[10px] font-black uppercase text-primary bg-primary/5 px-3 py-2 rounded-xl"
              >
                Details <ArrowRight size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- Modal: Premium Details --- */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-4 z-50">
          <div className="bg-white rounded-t-[40px] md:rounded-[40px] p-6 md:p-10 w-full max-w-lg shadow-2xl relative overflow-hidden animate-in slide-in-from-bottom duration-500">
            <div className="w-16 h-1.5 bg-gray-200 rounded-full mx-auto mb-8 md:hidden"></div>

            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-tighter">
                Transaction Detail
              </h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-3 bg-gray-50 text-gray-500 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto max-h-[70vh] pr-1 scrollbar-hide">
              {/* Vendor Profile Section */}
              <div className="p-5 bg-gray-50 rounded-[28px] border border-gray-100 space-y-3">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2.5 bg-white rounded-xl shadow-sm text-primary">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-800">
                      {selectedRequest.paymentDetails?.name || "Unknown Vendor"}
                    </p>
                    <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">
                      {selectedRequest.paymentDetails?.role || "Seller"}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                  <div className="bg-white p-3 rounded-xl border border-gray-50">
                    <p className="text-gray-400 uppercase mb-0.5">Email</p>
                    <p className="text-gray-800 break-all">
                      {selectedRequest.paymentDetails?.email}
                    </p>
                  </div>
                  <div
                    className="bg-white p-3 rounded-xl border border-gray-50 group/copy cursor-pointer"
                    onClick={() => {
                      navigator.clipboard.writeText(selectedRequest.vendorId);
                      toast.success("Vendor ID Copied!");
                    }}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-gray-400 uppercase mb-0.5">
                        Vendor ID
                      </p>
                      <span className="opacity-0 group-hover:opacity-100 text-gray-400">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            width="14"
                            height="14"
                            x="8"
                            y="8"
                            rx="2"
                            ry="2"
                          />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      </span>
                    </div>
                    <p className="text-gray-800 truncate">
                      #{selectedRequest.vendorId?.slice(-8)}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-gray-50">
                    <p className="text-gray-400 uppercase mb-0.5">Store ID</p>
                    <p className="text-gray-800">
                      #{selectedRequest.paymentDetails?.storeId}
                    </p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-gray-50">
                    <p className="text-gray-400 uppercase mb-0.5">Area ID</p>
                    <p className="text-gray-800">
                      #{selectedRequest.paymentDetails?.areaId}
                    </p>
                  </div>
                </div>
              </div>

              {/* The Dark Method Card */}
              <div className="bg-[#111111] text-white p-6 md:p-8 rounded-[32px] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-primary/20 rounded-full blur-3xl transition-all"></div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-10 text-gray-500">
                    <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white">
                      {selectedRequest.methodType === "bkash" ? (
                        <CreditCard size={24} />
                      ) : (
                        <Banknote size={24} />
                      )}
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[3px]">
                      Official Payout
                    </p>
                  </div>

                  {selectedRequest.methodType === "bkash" ? (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                        bKash Number
                      </p>
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-2xl md:text-3xl font-black tracking-[4px] truncate">
                          {selectedRequest.paymentDetails?.bkashNumber}
                        </p>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(
                              selectedRequest.paymentDetails?.bkashNumber,
                            );
                            toast.success("Copied to clipboard!");
                          }}
                          className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              width="14"
                              height="14"
                              x="8"
                              y="8"
                              rx="2"
                              ry="2"
                            />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex justify-between items-start border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1 italic">
                            Account Holder
                          </p>
                          <p className="text-base font-black uppercase">
                            {selectedRequest.paymentDetails?.accountName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-1 italic">
                            Bank Name
                          </p>
                          <p className="text-base font-black uppercase text-primary">
                            {selectedRequest.paymentDetails?.bankName}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center group/copy hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors">
                          <div>
                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-0.5 italic">
                              Account Number
                            </p>
                            <p className="text-lg font-black tracking-[2px]">
                              {selectedRequest.paymentDetails?.accountNumber}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(
                                selectedRequest.paymentDetails?.accountNumber,
                              );
                              toast.success("Acc Number Copied!");
                            }}
                            className="p-2 text-gray-400 hover:text-white"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect
                                width="14"
                                height="14"
                                x="8"
                                y="8"
                                rx="2"
                                ry="2"
                              />
                              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                            </svg>
                          </button>
                        </div>

                        <div className="flex justify-between items-center group/copy hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors">
                          <div>
                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-0.5 italic">
                              Routing Number
                            </p>
                            <p className="text-sm font-bold tracking-[1px]">
                              {selectedRequest.paymentDetails?.routingNumber ||
                                "N/A"}
                            </p>
                          </div>
                          {selectedRequest.paymentDetails?.routingNumber && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  selectedRequest.paymentDetails?.routingNumber,
                                );
                                toast.success("Routing Copied!");
                              }}
                              className="p-2 text-gray-400 hover:text-white"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect
                                  width="14"
                                  height="14"
                                  x="8"
                                  y="8"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                              </svg>
                            </button>
                          )}
                        </div>

                        <div className="flex justify-between items-center group/copy hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors border-t border-white/10 pt-3">
                          <div>
                            <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mb-0.5 italic">
                              Branch Name
                            </p>
                            <p className="text-xs font-bold text-gray-300">
                              {selectedRequest.paymentDetails?.branchName}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Breakdown */}
              <div className="p-6 bg-gray-50 rounded-[32px] border border-gray-100 space-y-3">
                <div className="flex justify-between text-xs font-bold text-gray-500">
                  <span>Requested Amount</span>
                  <span className="text-gray-800 italic">
                    ৳{selectedRequest.requestAmount}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-bold text-gray-500">
                  <span>Service Charge (14%)</span>
                  <span className="text-red-500 italic">
                    - ৳{selectedRequest.chargeAmount}
                  </span>
                </div>
                <div className="pt-3 border-t border-dashed border-gray-200 flex justify-between items-center">
                  <span className="text-sm font-black text-gray-900 uppercase italic">
                    Payable
                  </span>
                  <span className="text-2xl font-black text-primary">
                    ৳{selectedRequest.payableAmount}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowDetailsModal(false)}
              className="w-full mt-8 bg-gray-900 text-white py-4 rounded-[24px] font-black uppercase text-xs tracking-widest hover:bg-black transition-all"
            >
              Dismiss Details
            </button>
          </div>
        </div>
      )}

      {/* --- Modal: Reject Reason --- */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[40px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in duration-300">
            <h2 className="text-xl font-black text-gray-900 uppercase mb-2">
              Reject Payout
            </h2>
            <p className="text-gray-500 text-sm font-medium mb-6 italic underline decoration-red-100">
              Reason is required for rejection.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-3xl outline-none focus:ring-2 focus:ring-red-500/10 font-bold text-sm mb-6"
              placeholder="e.g. Account details mismatched..."
              rows={4}
            />
            <div className="flex gap-4">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-4 font-black text-xs text-gray-400 uppercase"
              >
                Cancel
              </button>
              <button
                disabled={!rejectReason || isUpdating}
                onClick={() =>
                  handleStatusUpdate(
                    selectedRequest._id,
                    "rejected",
                    rejectReason,
                  )
                }
                className="flex-1 py-4 bg-red-600 text-white font-black text-xs rounded-2xl uppercase shadow-lg shadow-red-100 disabled:bg-gray-200"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
