"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { Loader2, Eye, X } from "lucide-react";

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingResolveId, setLoadingResolveId] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);

  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API}/user/reports`);
      console.log("🔥 REPORTS:", res.data.reports);
      setReports(res.data.reports || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleResolve = async (id) => {
    try {
      setLoadingResolveId(id);

      await axios.patch(`${API}/user/reports/${id}/resolve`);

      setReports((prev) =>
        prev.map((r) =>
          r._id === id ? { ...r, status: "resolved" } : r
        )
      );

      if (selectedReport?._id === id) {
        setSelectedReport({ ...selectedReport, status: "resolved" });
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingResolveId(null);
    }
  };

  const getConsignmentId = (order) => {
    return order?.shipments?.[0]?.pathao?.consignmentId || "N/A";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="animate-spin w-6 h-6 text-orange-500" />
      </div>
    );
  }

  return (
    <div className="p-3 md:p-6 bg-gray-50 min-h-screen">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-lg md:text-2xl font-bold">
          Reports Dashboard
        </h1>

        <button
          onClick={fetchReports}
          className="px-4 py-2 text-sm bg-white border rounded-lg hover:bg-gray-100"
        >
          Refresh
        </button>
      </div>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Order</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {reports.map((r) => (
              <tr key={r._id} className="border-t">

                <td className="p-3 flex gap-2 items-center">
                  <img
                    src={r.product?.imageUrl}
                    className="w-10 h-10 rounded object-cover"
                  />
                  
                  <div>
                    <p className="font-medium">{r.product?.name}</p>
                    <p className="text-xs text-gray-400">
                      <span className="font-extrabold text-[12px]">৳ </span>{r.product?.price} 
                    </p>
                  </div>
                </td>

                <td className="p-3 text-xs">
                  <p>{r.userEmail}</p>
                  <p className="text-gray-400">
                    {r.order?.customer?.phone}
                  </p>
                </td>

                <td className="p-3 text-xs">
                  <p>{r.order?._id}</p>
                  <p className="text-gray-400">
                    CN: {getConsignmentId(r.order)}
                  </p>
                </td>

                <td className="p-3">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    r.status === "resolved"
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {r.status}
                  </span>
                </td>

                <td className="p-3">
                  <button
                    onClick={() => setSelectedReport(r)}
                    className="px-3 py-1 border rounded text-xs mr-2"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  {r.status !== "resolved" && (
                    <button
                      onClick={() => handleResolve(r._id)}
                      className="px-3 py-1 bg-primary font-semibold text-white rounded text-xs"
                    >
                      {loadingResolveId === r._id ? "..." : "Resolve"}
                    </button>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= MOBILE / TABLET CARD UI ================= */}
      <div className="md:hidden space-y-3">
        {reports.map((r) => (
          <div
            key={r._id}
            className="bg-white rounded-xl shadow p-3"
          >

            <div className="flex gap-3">
              <img
                src={r.product?.imageUrl}
                className="w-14 h-14 rounded object-cover"
              />

              

              <div className="flex-1">
                <p className="font-semibold text-sm">
                  {r.product?.name}
                </p>

                <p className="text-xs text-gray-500">
                  {r.userEmail}
                </p>

                <p className="text-xs text-gray-400">
                  Order: {r.order?._id?.slice(0, 10)}...
                </p>

                <p className="text-xs text-blue-500">
                  CN: {getConsignmentId(r.order)}
                </p>

                <div className="flex justify-between mt-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    r.status === "resolved"
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {r.status}
                  </span>

                  <button
                    onClick={() => setSelectedReport(r)}
                    className="text-xs border bg-primary/10 border-primary/30 text-primary px-2 py-1 rounded"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ================= MODAL ================= */}
      {selectedReport && (() => {

        const matchedItem = selectedReport?.order?.items?.find(
          (item) => item.productId === selectedReport?.productId
        );

        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center md:p-3 p-2 z-50">

            <div className="bg-white w-full max-w-3xl rounded-xl md:p-5 p-3 relative overflow-y-auto max-h-[90vh]">

              <button
                onClick={() => setSelectedReport(null)}
                className="absolute right-3 top-3"
              >
                <X />
              </button>

              <h2 className="text-xl font-bold mb-4">
                Report Details
              </h2>

              <div className="grid md:grid-cols-2 gap-4">

                <div className="border rounded-lg p-3">
                  <h3 className="font-semibold mb-2">Product</h3>

                  <img
                    src={selectedReport.product?.imageUrl}
                    className="w-full h-40 object-cover rounded"
                  />
                  

                  <p className="mt-2 font-medium">
                    {selectedReport.product?.name}
                  </p>

                  <p className="text-sm">
                    Price: <span className="font-extrabold text-[12px]">৳ </span>{matchedItem?.price || selectedReport.product?.price}
                  </p>

                  <p className="text-sm">
                    Color: {matchedItem?.color || "N/A"}
                  </p>

                  <p className="text-sm">
                    Size: {matchedItem?.size || "N/A"}
                  </p>

                  <p className="text-sm">
                    Qty: {matchedItem?.quantity || 1}
                  </p>

                </div>

                <div className="border rounded-lg p-3">
                  <h3 className="font-semibold mb-2 underline">Customer</h3>
                  <p className="text-gray-900 text-sm font-semibold"> Name:<span className="text-gray-700 font-normal"> {selectedReport.order?.customer.name
}</span></p>
                  <p className="text-gray-900 text-sm font-semibold">Email: <span className="text-gray-700 font-normal">{selectedReport.userEmail}</span></p>
                  <p className="text-gray-900 text-sm font-semibold">Address:<span className="text-gray-700 font-normal">{selectedReport.order?.customer.address
                    }</span></p>
                    <p className="text-gray-900 text-sm font-semibold">Phone:<span className="text-gray-700 font-normal">{selectedReport.order?.customer.phone
}</span></p>


                  <h3 className="font-semibold mt-4 mb-2 underline">Order</h3>

                  <p className="text-sm">ID: {selectedReport.order?._id}</p>
                  <p className="text-sm">Subtotal: <span className="font-extrabold text-[12px]">৳ </span>{selectedReport.order?.subtotal}</p>
                  <p className="text-sm">Delivery: <span className="font-extrabold  text-[12px]">৳ </span>{selectedReport.order?.deliveryCharge}</p>
                  <p className="text-sm font-bold text-green-600">
                    Total: <span className="font-extrabold text-[12px]">৳ </span>{selectedReport.order?.total}
                  </p>

                  <p className="text-sm mt-2 text-blue-600">
                    ConsignmentID: {getConsignmentId(selectedReport.order)}
                  </p>
                </div>

              </div>

              <div className="mt-4 bg-gray-50 p-3 rounded border">
                <p className="text-sm">{selectedReport.message}</p>
              </div>
              {selectedReport.reportImage && (
  <div className="mt-2">
    <p className="text-sm text-gray-700 mb-1">Report Image</p>

    <img
      src={selectedReport.reportImage}
      onClick={() => setZoomImage(selectedReport.reportImage)}
      className="w-40 md:w-46 md:h-46 h-40 object-cover rounded border cursor-pointer hover:opacity-80 transition"
    />
  </div>
)}

              {selectedReport.status !== "resolved" && (
                <button
                  onClick={() => handleResolve(selectedReport._id)}
                  className="mt-4 w-full bg-primary text-white py-2 rounded-full"
                >
                  Mark as Resolved
                </button>
              )}

            </div>
          </div>
        );
        
      })()}


      {zoomImage && (
  <div
    className="fixed inset-0 bg-black/80 flex items-center justify-center z-[999]"
    onClick={() => setZoomImage(null)}
  >
    <img
      src={zoomImage}
      className="max-w-[90%] max-h-[90%] rounded shadow-lg"
    />
  </div>
)}
    </div>
  

);

  
}