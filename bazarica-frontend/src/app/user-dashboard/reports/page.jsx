"use client";

import { Loader2, RefreshCcw, Store } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { useGetReportsQuery } from "../../../../redux/slices/reportApi/reportApi";

const STATUS_LABELS = {
  pending_vendor_review: "Waiting for Vendor Review",
  pending_admin_review: "Waiting for Bazarica Review",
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

export default function ReportsHistoryPage() {
  const { data: session } = useSession();
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data, isLoading } = useGetReportsQuery(
    {
      userEmail: session?.user?.email,
      status: statusFilter !== "all" ? statusFilter : undefined,
      requestType: typeFilter !== "all" ? typeFilter : undefined,
    },
    { skip: !session?.user?.email },
  );

  const reports = data?.reports || [];

  if (!session?.user?.email) {
    return <p className="p-6 text-center">Login required</p>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-3 py-4 md:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Return & Exchange Requests
            </h1>
            <p className="text-sm text-gray-500">
              Track every request from your Bazarica account.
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
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
            <RefreshCcw className="mx-auto mb-4 h-10 w-10 text-primary/70" />
            <h2 className="text-lg font-semibold text-gray-900">
              No requests found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Open one from your delivered orders whenever you need a return or
              exchange.
            </p>
            <Link
              href="/user-dashboard/my-orders"
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white"
            >
              Go to My Orders
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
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
                        {TYPE_LABELS[report.requestType] || "Request"}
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
                      alt={product.name || "Requested item"}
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

                    <div className="rounded-2xl border border-gray-100 p-4">
                      <p className="font-semibold text-gray-900">
                        Vendor Snapshot
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-gray-700">
                        <Store className="h-4 w-4 text-primary" />
                        <span>
                          {report.vendorName ||
                            product.vendorName ||
                            "Vendor unavailable"}
                        </span>
                      </div>
                      <p className="mt-2">
                        Vendor Review:{" "}
                        {report.vendorDecision?.status || "Waiting"}
                      </p>
                      <p>
                        Bazarica Review:{" "}
                        {report.adminDecision?.status || "Waiting"}
                      </p>
                      <p>Customer: {customer.name || session.user.email}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                    <p className="font-semibold text-gray-900">Your message</p>
                    <p className="mt-2 whitespace-pre-line">{report.message}</p>
                  </div>

                  {isSnapshotOnly && (
                    <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      Latest order or product details are incomplete, so this
                      view is using the saved request snapshot from your
                      account.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
