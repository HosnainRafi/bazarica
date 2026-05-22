"use client";

import { Loader2, RefreshCcw, Store } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import Swal from "sweetalert2";
import {
  useGetReportsQuery,
  useUpdateReportStatusMutation,
} from "../../../../../../redux/slices/reportApi/reportApi";

const STATUS_LABELS = {
  pending_vendor_review: "Waiting for Your Review",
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

export default function VendorReturnExchangePage() {
  const { data: session } = useSession();
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const vendorEmail = session?.user?.email;

  const { data, isLoading, refetch } = useGetReportsQuery(
    {
      vendorEmail,
      status: statusFilter !== "all" ? statusFilter : undefined,
      requestType: typeFilter !== "all" ? typeFilter : undefined,
    },
    { skip: !vendorEmail },
  );
  const [updateReportStatus] = useUpdateReportStatusMutation();

  const reports = data?.reports || [];

  const handleVendorDecision = async (id, status) => {
    const confirm = await Swal.fire({
      title: `${status === "approved" ? "Approve" : "Reject"} request?`,
      text: "Bazarica will take the final decision after your review.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: status === "approved" ? "#16a34a" : "#dc2626",
    });

    if (!confirm.isConfirmed) return;

    const response = await updateReportStatus({
      id,
      actorType: "vendor",
      actorEmail: vendorEmail,
      status,
    });

    if (response.error) {
      await Swal.fire(
        "Error",
        response.error?.data?.message || "Failed to update request",
        "error",
      );
      return;
    }

    await Swal.fire("Success", "Vendor review sent to Bazarica", "success");
    refetch();
  };

  if (!vendorEmail) {
    return <p className="p-6">Login required</p>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-3 md:p-6">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Return & Exchange
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review customer requests first. Bazarica will finalise each
              decision.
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
              <option value="pending_vendor_review">
                Waiting for Your Review
              </option>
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

      {reports.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <Store className="mx-auto mb-4 h-10 w-10 text-primary/70" />
          <h2 className="text-lg font-semibold text-gray-900">
            No requests found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Return and exchange requests assigned to your products will appear
            here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {reports.map((report) => {
            const product = report.product || report.productSnapshot || {};
            const order = report.order || report.orderSnapshot || {};
            const customer = report.customerSnapshot || {};
            const isSnapshotOnly = !report.product || !report.order;

            return (
              <div
                key={report._id}
                className="rounded-3xl bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/70">
                      {TYPE_LABELS[report.requestType] || report.requestType}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-gray-900">
                      {product.name || "Saved item snapshot"}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Request ID: {report._id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[report.status] || "bg-gray-100 text-gray-700"}`}
                  >
                    {STATUS_LABELS[report.status] || report.status}
                  </span>
                </div>

                <div className="mt-4 flex gap-4 rounded-2xl border border-gray-100 bg-gray-50 p-4">
                  <img
                    src={product.imageUrl || "/logo/bazarica-logo.png"}
                    alt={product.name || "Requested product"}
                    className="h-20 w-20 rounded-2xl object-cover"
                  />

                  <div className="space-y-1 text-sm text-gray-600">
                    <p className="font-medium text-gray-900">
                      {product.name || "Saved item snapshot"}
                    </p>
                    <p>Price: ৳{product.price || 0}</p>
                    <p>Quantity: {product.quantity || 1}</p>
                    <p>Colour: {product.selectedColor || "N/A"}</p>
                    <p>Size: {product.selectedSize || "N/A"}</p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-sm text-gray-600 md:grid-cols-2">
                  <div className="rounded-2xl border border-gray-100 p-4">
                    <p className="font-semibold text-gray-900">
                      Customer Snapshot
                    </p>
                    <p className="mt-2">Name: {customer.name || "N/A"}</p>
                    <p>Email: {report.userEmail}</p>
                    <p>Phone: {customer.phone || "N/A"}</p>
                    <p>Address: {customer.address || "N/A"}</p>
                  </div>

                  <div className="rounded-2xl border border-gray-100 p-4">
                    <p className="font-semibold text-gray-900">
                      Order Snapshot
                    </p>
                    <p className="mt-2">
                      Order ID: {order._id || order.orderId || report.orderId}
                    </p>
                    <p>
                      Status:{" "}
                      {order.status ||
                        report.orderSnapshot?.status ||
                        "Unknown"}
                    </p>
                    <p>
                      Tracking:{" "}
                      {order.shipments?.[0]?.pathao?.consignmentId ||
                        order.trackingId ||
                        "N/A"}
                    </p>
                    <p>
                      Total: ৳
                      {order.totalAmount ||
                        order.total ||
                        report.orderSnapshot?.total ||
                        0}
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                  <p className="font-semibold text-gray-900">
                    Customer message
                  </p>
                  <p className="mt-2 whitespace-pre-line">{report.message}</p>
                </div>

                {report.reportImage && (
                  <img
                    src={report.reportImage}
                    alt="Customer evidence"
                    className="mt-4 h-40 w-full rounded-2xl object-cover"
                  />
                )}

                {isSnapshotOnly && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Latest order or product data is incomplete, so this request
                    is showing the saved account snapshot.
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-3">
                  {report.status === "pending_vendor_review" ? (
                    <>
                      <button
                        onClick={() =>
                          handleVendorDecision(report._id, "approved")
                        }
                        className="rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        Approve for Bazarica Review
                      </button>

                      <button
                        onClick={() =>
                          handleVendorDecision(report._id, "rejected")
                        }
                        className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                      >
                        Reject for Bazarica Review
                      </button>
                    </>
                  ) : (
                    <div className="rounded-full bg-gray-100 px-4 py-2 text-sm text-gray-600">
                      Vendor review:{" "}
                      {report.vendorDecision?.status || "Waiting"}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
