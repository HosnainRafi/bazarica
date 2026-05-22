"use client";

import { Eye, Loader2, RefreshCcw, X } from "lucide-react";
import { useState } from "react";
import {
  useGetReportsQuery,
  useResolveReportMutation,
  useUpdateReportStatusMutation,
} from "../../../../redux/slices/reportApi/reportApi";

const STATUS_LABELS = {
  pending_vendor_review: "Waiting for Vendor",
  pending_admin_review: "Waiting for Bazarica",
  approved: "Approved",
  rejected: "Rejected",
  resolved: "Resolved",
};

const STATUS_STYLES = {
  pending_vendor_review: "bg-amber-100 text-amber-700",
  pending_admin_review: "bg-sky-100 text-sky-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  resolved: "bg-gray-200 text-gray-700",
};

const TYPE_LABELS = {
  return: "Return",
  exchange: "Exchange",
};

export default function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);
  const [zoomImage, setZoomImage] = useState(null);

  const { data, isLoading, refetch } = useGetReportsQuery({
    status: statusFilter !== "all" ? statusFilter : undefined,
    requestType: typeFilter !== "all" ? typeFilter : undefined,
  });
  const [updateReportStatus, { isLoading: isUpdating }] =
    useUpdateReportStatusMutation();
  const [resolveReport, { isLoading: isResolving }] =
    useResolveReportMutation();

  const reports = data?.reports || [];

  const handleDecision = async (reportId, status) => {
    const response = await updateReportStatus({
      id: reportId,
      actorType: "admin",
      status,
    });

    if (!response.error) {
      refetch();
      if (selectedReport?._id === reportId) {
        setSelectedReport(null);
      }
    }
  };

  const handleResolve = async (reportId) => {
    const response = await resolveReport(reportId);

    if (!response.error) {
      refetch();
      if (selectedReport?._id === reportId) {
        setSelectedReport(null);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-6">
      <div className="mb-5 rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-lg font-bold md:text-2xl">
              Return & Exchange Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Vendor review happens first. Bazarica makes the final decision and
              closes the request.
            </p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm"
            >
              <option value="all">All Types</option>
              <option value="return">Return</option>
              <option value="exchange">Exchange</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="pending_vendor_review">Waiting for Vendor</option>
              <option value="pending_admin_review">Waiting for Bazarica</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="resolved">Resolved</option>
            </select>

            <button
              onClick={refetch}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700"
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="hidden overflow-x-auto rounded-3xl bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">Type</th>
              <th className="p-4">Product</th>
              <th className="p-4">Vendor Review</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Order</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {reports.map((report) => {
              const product = report.product || report.productSnapshot || {};
              const order = report.order || report.orderSnapshot || {};
              const customer = report.customerSnapshot || {};

              return (
                <tr
                  key={report._id}
                  className="border-t border-gray-100 align-top"
                >
                  <td className="p-4 font-semibold text-primary">
                    {TYPE_LABELS[report.requestType] || report.requestType}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.imageUrl || "/logo/bazarica-logo.png"}
                        alt={product.name || "Requested product"}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {product.name || "Saved item snapshot"}
                        </p>
                        <p className="text-xs text-gray-500">
                          ৳{product.price || 0}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-gray-600">
                    <p>{report.vendorDecision?.status || "Waiting"}</p>
                    <p className="text-gray-400">
                      {report.vendorName ||
                        product.vendorName ||
                        "Unknown vendor"}
                    </p>
                  </td>
                  <td className="p-4 text-xs text-gray-600">
                    <p>{report.userEmail}</p>
                    <p className="text-gray-400">
                      {customer.phone ||
                        report.order?.customer?.phone ||
                        "No phone"}
                    </p>
                  </td>
                  <td className="p-4 text-xs text-gray-600">
                    <p>{order._id || order.orderId || report.orderId}</p>
                    <p className="text-gray-400">
                      CN:{" "}
                      {order.shipments?.[0]?.pathao?.consignmentId ||
                        order.trackingId ||
                        "N/A"}
                    </p>
                  </td>
                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[report.status] || "bg-gray-100 text-gray-700"}`}
                    >
                      {STATUS_LABELS[report.status] || report.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="rounded-lg border border-gray-200 px-3 py-1 text-xs"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      {report.status === "pending_admin_review" && (
                        <>
                          <button
                            onClick={() =>
                              handleDecision(report._id, "approved")
                            }
                            disabled={isUpdating}
                            className="rounded-lg bg-green-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              handleDecision(report._id, "rejected")
                            }
                            disabled={isUpdating}
                            className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {["approved", "rejected"].includes(report.status) && (
                        <button
                          onClick={() => handleResolve(report._id)}
                          disabled={isResolving}
                          className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white"
                        >
                          {isResolving ? "..." : "Resolve"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {reports.map((report) => {
          const product = report.product || report.productSnapshot || {};

          return (
            <div
              key={report._id}
              className="rounded-3xl bg-white p-4 shadow-sm"
            >
              <div className="flex gap-3">
                <img
                  src={product.imageUrl || "/logo/bazarica-logo.png"}
                  alt={product.name || "Requested product"}
                  className="h-16 w-16 rounded-2xl object-cover"
                />

                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase text-primary">
                    {TYPE_LABELS[report.requestType] || report.requestType}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {product.name || "Saved item snapshot"}
                  </p>
                  <p className="text-xs text-gray-500">{report.userEmail}</p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${STATUS_STYLES[report.status] || "bg-gray-100 text-gray-700"}`}
                  >
                    {STATUS_LABELS[report.status] || report.status}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedReport(report)}
                  className="rounded-full border border-gray-200 px-3 py-1 text-xs"
                >
                  View
                </button>

                {report.status === "pending_admin_review" && (
                  <>
                    <button
                      onClick={() => handleDecision(report._id, "approved")}
                      className="rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleDecision(report._id, "rejected")}
                      className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Reject
                    </button>
                  </>
                )}

                {["approved", "rejected"].includes(report.status) && (
                  <button
                    onClick={() => handleResolve(report._id)}
                    className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedReport &&
        (() => {
          const product =
            selectedReport.product || selectedReport.productSnapshot || {};
          const order =
            selectedReport.order || selectedReport.orderSnapshot || {};
          const customer = selectedReport.customerSnapshot || {};
          const matchedItem = selectedReport?.order?.items?.find(
            (item) =>
              String(item.productId) === String(selectedReport?.productId),
          );
          const isSnapshotOnly =
            !selectedReport.product || !selectedReport.order;

          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3">
              <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="absolute right-4 top-4 rounded-full bg-gray-100 p-2"
                >
                  <X className="h-4 w-4" />
                </button>

                <h2 className="text-xl font-bold text-gray-900">
                  Request Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {TYPE_LABELS[selectedReport.requestType] ||
                    selectedReport.requestType}
                </p>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-gray-100 p-4">
                    <img
                      src={product.imageUrl || "/logo/bazarica-logo.png"}
                      alt={product.name || "Requested product"}
                      className="h-48 w-full rounded-2xl object-cover"
                    />
                    <p className="mt-3 text-lg font-semibold text-gray-900">
                      {product.name || "Saved item snapshot"}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Price: ৳{matchedItem?.price || product.price || 0}
                    </p>
                    <p className="text-sm text-gray-600">
                      Quantity: {matchedItem?.quantity || product.quantity || 1}
                    </p>
                    <p className="text-sm text-gray-600">
                      Colour:{" "}
                      {matchedItem?.color ||
                        matchedItem?.selectedColor ||
                        product.selectedColor ||
                        "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">
                      Size:{" "}
                      {matchedItem?.size ||
                        matchedItem?.selectedSize ||
                        product.selectedSize ||
                        "N/A"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-4 text-sm text-gray-600">
                    <p className="font-semibold text-gray-900">
                      Customer Snapshot
                    </p>
                    <p className="mt-2">
                      Name:{" "}
                      {selectedReport.order?.customer?.name ||
                        customer.name ||
                        "N/A"}
                    </p>
                    <p>Email: {selectedReport.userEmail}</p>
                    <p>
                      Phone:{" "}
                      {selectedReport.order?.customer?.phone ||
                        customer.phone ||
                        "N/A"}
                    </p>
                    <p>
                      Address:{" "}
                      {selectedReport.order?.customer?.address ||
                        customer.address ||
                        "N/A"}
                    </p>

                    <p className="mt-4 font-semibold text-gray-900">
                      Order Snapshot
                    </p>
                    <p className="mt-2">
                      Order ID:{" "}
                      {order._id || order.orderId || selectedReport.orderId}
                    </p>
                    <p>
                      Total: ৳
                      {order.totalAmount ||
                        order.total ||
                        selectedReport.orderSnapshot?.total ||
                        0}
                    </p>
                    <p>
                      Tracking:{" "}
                      {order.shipments?.[0]?.pathao?.consignmentId ||
                        order.trackingId ||
                        "N/A"}
                    </p>
                    <p className="mt-2">
                      Vendor review:{" "}
                      {selectedReport.vendorDecision?.status || "Waiting"}
                    </p>
                    <p>
                      Bazarica review:{" "}
                      {selectedReport.adminDecision?.status || "Waiting"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                  <p className="font-semibold text-gray-900">
                    Customer message
                  </p>
                  <p className="mt-2 whitespace-pre-line">
                    {selectedReport.message}
                  </p>
                </div>

                {selectedReport.reportImage && (
                  <div className="mt-4">
                    <p className="mb-2 text-sm font-semibold text-gray-900">
                      Evidence
                    </p>
                    <img
                      src={selectedReport.reportImage}
                      alt="Request evidence"
                      className="h-48 w-full cursor-zoom-in rounded-2xl object-cover"
                      onClick={() => setZoomImage(selectedReport.reportImage)}
                    />
                  </div>
                )}

                {isSnapshotOnly && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    This request is using the saved snapshot because current
                    order or product data is incomplete.
                  </div>
                )}
              </div>
            </div>
          );
        })()}

      {zoomImage && (
        <div
          className="fixed inset-0 z-999 flex items-center justify-center bg-black/80"
          onClick={() => setZoomImage(null)}
        >
          <img
            src={zoomImage}
            alt="Request evidence"
            className="max-h-[90%] max-w-[90%] rounded shadow-lg"
          />
        </div>
      )}
    </div>
  );
}
