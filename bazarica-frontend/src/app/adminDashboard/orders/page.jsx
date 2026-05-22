"use client";

import { Store } from "lucide-react";
import { useState } from "react";
import Swal from "sweetalert2";
import {
  useGetAllOrdersQuery,
  useUpdateOrderMutation,
} from "../../../../redux/slices/orderApi/orderApi";

// Icons for better UI
const EyeIcon = () => (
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
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const CheckIcon = () => (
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
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const TruckIcon = () => (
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
    <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
    <polyline points="16 8 20 8 23 11 23 16" />
    <line x1="16" y1="16" x2="23" y2="16" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const XIcon = () => (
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
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const formatOrderStatusLabel = (status) => {
  const labels = {
    pending: "Awaiting Bazarica Approval",
    pending_admin_approval: "Awaiting Bazarica Approval",
    pending_vendor_approval: "Awaiting Vendor Approval",
    accepted: "Order Confirmed",
    confirmed: "Order Confirmed",
    partially_accepted: "Vendor Review In Progress",
    processing: "Vendor Review In Progress",
    delivered: "Delivered",
    rejected: "Rejected",
  };

  return (
    labels[status] ||
    status
      ?.replaceAll("_", " ")
      ?.replace(/\b\w/g, (letter) => letter.toUpperCase()) ||
    "Unknown"
  );
};

const AdminAllOrders = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [adminMsg, setAdminMsg] = useState("");

  const {
    data: orders = [],
    isLoading,
    isError,
    refetch,
  } = useGetAllOrdersQuery();

  const [updateOrder] = useUpdateOrderMutation();

  const handleSendAdminMessage = async () => {
    if (!adminMsg.trim()) {
      return Swal.fire("Error", "Message cannot be empty", "error");
    }

    const res = await updateOrder({
      orderId: selectedOrder._id,
      data: {
        adminMessage: adminMsg,
      },
    });

    if (res.error) {
      Swal.fire("Error", "Failed", "error");
    } else {
      Swal.fire("Success", "Message Sent", "success");
      setAdminMsg("");
      refetch();
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const confirm = await Swal.fire({
        title: `Change status to "${newStatus}"?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "No",
        confirmButtonColor: "#2563eb",
        cancelButtonColor: "#9ca3af",
      });

      if (!confirm.isConfirmed) return;

      const res = await updateOrder({ orderId, data: { status: newStatus } });

      if (res.error) {
        const message = res.error?.data?.message || "Update failed.";
        Swal.fire("Error", message, "error");
      } else {
        Swal.fire(
          "Success",
          `Order marked as ${formatOrderStatusLabel(newStatus)}`,
          "success",
        );
        await refetch();
      }
    } catch (err) {
      console.error("Failed to update order status:", err);
      Swal.fire("Error", "Could not update order status", "error");
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      filterStatus === "all" || order.status === filterStatus;
    const matchesSearch =
      order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order._id?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  let vendorGroups = [];

  if (selectedOrder) {
    vendorGroups = Object.values(
      (selectedOrder.items || []).reduce((acc, item) => {
        if (!acc[item.vendorEmail]) {
          acc[item.vendorEmail] = {
            vendorName: item.vendorName,
            vendorEmail: item.vendorEmail,
            items: [],
          };
        }
        acc[item.vendorEmail].items.push(item);
        return acc;
      }, {}),
    );
  }

  const buildTimeline = (shipment, order) => {
    let timeline = [];

    timeline.push({
      label: "Order Placed",
      time: order.createdAt,
      status: "done",
    });

    if (
      !["pending", "pending_admin_approval", "rejected"].includes(order?.status)
    ) {
      timeline.push({
        label: "Bazarica Approved",
        time: null,
        status: "done",
      });
    }

    if (shipment?.status === "accepted") {
      timeline.push({
        label: "Vendor Approved",
        time: shipment.updatedAt || shipment.createdAt,
        status: "done",
      });
    }

    const history = (shipment?.pathao?.history || []).slice().reverse();

    history.forEach((h) => {
      const time =
        h?.updated_at || h?.updatedAt || h?.timestamp || h?.time || null;

      timeline.push({
        label: h?.status || "Unknown",
        time: time ? new Date(time) : null,
        status: "done",
      });
    });

    // ✅ SORT by time (BEST)
    timeline = timeline.sort(
      (a, b) => new Date(b.time || 0) - new Date(a.time || 0),
    );

    return timeline;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-20 text-red-500 font-medium">
        Failed to load orders.
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
      {/* Header & Filter Section */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
            Order Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage customer orders and status updates
          </p>
        </div>

        {/* Filter and Search Section - Improved UI */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Orders
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by customer name, tracking ID, or order ID..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <XIcon />
                  </button>
                )}
              </div>
            </div>

            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <select
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:outline-none bg-white appearance-none cursor-pointer transition-all"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Orders</option>
                  <option value="pending_admin_approval">
                    Awaiting Bazarica Approval
                  </option>
                  <option value="pending_vendor_approval">
                    Awaiting Vendor Approval
                  </option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Vendor Review In Progress</option>
                  <option value="delivered">Delivered</option>
                  <option value="rejected">Rejected</option>
                </select>
                <svg
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-3 text-sm">
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
              Total: {orders.length}
            </span>
            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
              Filtered: {filteredOrders.length}
            </span>
            {searchTerm && (
              <span className="px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full">
                Searching: "{searchTerm}"
              </span>
            )}
            {filterStatus !== "all" && (
              <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full">
                Status: {filterStatus}
              </span>
            )}
          </div>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-10 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 text-gray-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.801 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.801 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              No orders found
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterStatus !== "all"
                ? "Try adjusting your search or filter to find what you're looking for."
                : "No orders have been placed yet."}
            </p>
            {(searchTerm || filterStatus !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setFilterStatus("all");
                }}
                className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-black transition-colors text-sm font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden bg-white rounded-xl shadow-sm border border-gray-200">
            <table className="min-w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-semibold border-b">
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Vendor</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4 font-mono text-gray-500 text-xs">
                      {order.vendorTrackingId ||
                        order._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="p-4 font-medium text-gray-800">
                      {order.customer?.name || "N/A"}
                    </td>
                    <td className="p-4 text-gray-600">
                      {order.items?.length > 0
                        ? new Set(order.items.map((item) => item.vendorEmail))
                            .size > 1
                          ? "Multi Vendor"
                          : order.items[0]?.vendorName || "N/A"
                        : "N/A"}
                    </td>
                    <td className="p-4 font-bold text-gray-800">
                      ৳
                      {order.items?.reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0,
                      )}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="p-4 text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <ActionButtons
                        order={order}
                        setSelectedOrder={setSelectedOrder}
                        handleStatusChange={handleStatusChange}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3"
              >
                <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-xs font-mono text-gray-400">
                      #{order.trackingId || order._id.slice(-6)}
                    </span>
                    <h3 className="font-bold text-gray-800 text-lg">
                      {order.customer?.name || "Unknown"}
                    </h3>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="flex justify-between text-sm py-1">
                  <span className="text-gray-500">Total:</span>
                  <span className="font-bold text-gray-900">
                    ৳
                    {order.items?.reduce(
                      (sum, item) => sum + item.price * item.quantity,
                      0,
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-2 justify-end">
                  <ActionButtons
                    order={order}
                    setSelectedOrder={setSelectedOrder}
                    handleStatusChange={handleStatusChange}
                    isMobile={true}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 md:p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">Order Details</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-600"
              >
                <XIcon />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm text-gray-700">
              {/* Order Info Grid */}
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                {/* <div>
  <p className="text-xs uppercase font-bold text-gray-400">
    Tracking ID
  </p>

  <p className="font-mono text-gray-800">
    {selectedOrder?.shipments?.[0]?.pathao?.consignmentId || "Pending"}
  </p>
</div> */}
                <div>
                  <p className="text-xs uppercase font-bold text-gray-400">
                    Order Date & Time
                  </p>
                  <p className="text-gray-800 font-medium">
                    {new Date(selectedOrder.createdAt).toLocaleDateString()}
                    <span className="text-gray-500 text-xs ml-1">
                      (
                      {new Date(selectedOrder.createdAt).toLocaleTimeString(
                        [],
                        { hour: "2-digit", minute: "2-digit" },
                      )}
                      )
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase font-bold text-gray-400">
                    Status
                  </p>
                  <p className="text-gray-800 font-medium">
                    {formatOrderStatusLabel(selectedOrder.status)}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-gray-400">
                    Customer
                  </p>

                  <p className="text-gray-600 text-sm">
                    Name: {selectedOrder.customer?.name || "N/A"}
                  </p>

                  <p className="text-xs text-gray-600">
                    Email {selectedOrder.customer?.email || "No email"}
                  </p>

                  <p className="text-xs text-gray-600">
                    Phone: {selectedOrder.customer?.phone || "No phone"}
                  </p>

                  <p className="text-xs text-gray-600">
                    Address: {selectedOrder.customer?.address || "No address"}
                  </p>
                </div>

                <div className="col-span-2 border-t pt-2 mt-2">
                  <p className="text-xs uppercase font-bold text-gray-400">
                    Total Amount
                  </p>
                  <p className="text-blue-600 font-bold text-xl">
                    ৳
                    {selectedOrder.items?.reduce(
                      (sum, item) => sum + item.price * item.quantity,
                      0,
                    )}
                  </p>
                </div>
              </div>

              {/* Items List with Vendor Info */}
              <div>
                <h3 className="font-bold mb-2 border-b pb-1 text-gray-800">
                  Ordered Items & Vendors
                </h3>
                <div className="space-y-6">
                  {vendorGroups.map((vendor, index) => {
                    const shipment =
                      selectedOrder?.shipments?.find(
                        (s) => s?.vendorEmail === vendor?.vendorEmail,
                      ) || {};

                    // subtotal
                    const subtotal =
                      vendor?.items?.reduce(
                        (sum, item) =>
                          sum + (item?.price || 0) * (item?.quantity || 0),
                        0,
                      ) || 0;

                    // delivery charge
                    const deliveryCharge = shipment?.pathao?.deliveryFee ?? 0;

                    // total
                    const total = subtotal + deliveryCharge;

                    const trackingId = shipment?.pathao?.consignmentId;

                    // recent status (safe + fallback chain)
                    const recentStatus = shipment?.pathao?.history?.length
                      ? shipment.pathao.history[
                          shipment.pathao.history.length - 1
                        ]?.status
                      : shipment?.pathao?.orderStatus ||
                        shipment?.status ||
                        "Pending";

                    return (
                      <div
                        key={index}
                        className="bg-white rounded-xl border shadow-sm overflow-hidden"
                      >
                        {/* Vendor Header */}
                        <div className="flex justify-between items-center p-4 bg-gray-50 border-b">
                          <div>
                            <h3 className="font-bold text-gray-800 flex items-center gap-1">
                              <Store className="h-3 w-3"></Store>{" "}
                              {vendor.vendorName}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {vendor.vendorEmail}
                            </p>
                            <p className="text-xs">
                              {" "}
                              Tracking Id:{" "}
                              <span className="text-primary">
                                {trackingId || "Pending"}
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            <span className="text-xs bg-white px-2 py-1 rounded shadow">
                              {vendor.items.length} items
                            </span>

                            {/* 🔥 Status badge */}
                            <span className="text-[10px] px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium capitalize">
                              Pathao Status : {recentStatus}
                            </span>
                          </div>
                        </div>

                        {/* Products */}
                        <div className="p-4 space-y-3">
                          {vendor.items.map((item, i) => (
                            <div
                              key={i}
                              className="flex gap-3 border p-3 rounded-lg"
                            >
                              <img
                                src={item.imageUrl}
                                className="w-14 h-14 object-cover rounded-md border"
                              />

                              <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-800 line-clamp-2">
                                  {item.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Qty: {item.quantity} × ৳{item.price}
                                </p>
                              </div>

                              <div className="font-bold text-gray-900 text-sm">
                                ৳{item.price * item.quantity}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="border-t bg-gray-50 px-4 py-3 text-sm">
                          <div className="flex justify-between text-gray-600 mb-1">
                            <span>Subtotal</span>
                            <span>৳{subtotal}</span>
                          </div>

                          <div className="flex justify-between text-gray-600 mb-1">
                            <span>Delivery Charge</span>
                            <span>৳{deliveryCharge}</span>
                          </div>

                          <div className="flex justify-between font-bold text-gray-900 text-base border-t pt-2 mt-2">
                            <span>Total</span>
                            <span>৳{total}</span>
                          </div>
                        </div>

                        {/* Timeline */}
                        {shipment &&
                          (() => {
                            const timeline = buildTimeline(
                              shipment,
                              selectedOrder,
                            );

                            return (
                              <div className="border-t bg-gray-50 p-5">
                                <h4 className="text-sm font-semibold text-gray-800 mb-4">
                                  Delivery Timeline
                                </h4>

                                <div className="relative">
                                  {/* vertical line */}
                                  <div className="absolute left-1.5 top-0 bottom-0 w-[2px] bg-gray-200"></div>

                                  <div className="space-y-5">
                                    {timeline.map((step, i) => (
                                      <div
                                        key={i}
                                        className="relative flex items-start gap-3"
                                      >
                                        {/* DOT */}
                                        <div
                                          className={`w-3 h-3 flex items-center justify-center rounded-full border-3 z-10
                  ${
                    step.status === "done"
                      ? "bg-green-500 border-green-500"
                      : "bg-white border-gray-300"
                  }`}
                                        >
                                          {step.status === "done" && (
                                            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                          )}
                                        </div>

                                        {/* CONTENT */}
                                        <div>
                                          <p className="text-sm font-medium text-gray-800">
                                            {step.label}
                                          </p>

                                          <p className="text-xs text-gray-500">
                                            {step.time
                                              ? new Date(
                                                  step.time,
                                                ).toLocaleString("en-US", {
                                                  month: "long",
                                                  day: "numeric",
                                                  year: "numeric",
                                                  hour: "2-digit",
                                                  minute: "2-digit",
                                                })
                                              : step.label === "Order Placed"
                                                ? "Just Now"
                                                : "Waiting..."}
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Tracking */}
                                {shipment.pathao?.consignmentId && (
                                  <div className="mt-4 text-xs text-gray-600">
                                    Tracking ID:{" "}
                                    <span className="font-semibold text-gray-800">
                                      {shipment.pathao.consignmentId}
                                    </span>
                                  </div>
                                )}

                                <textarea
                                  className="w-full mt-2 border rounded-lg p-2 text-sm"
                                  placeholder="Write admin message..."
                                  value={adminMsg}
                                  onChange={(e) => setAdminMsg(e.target.value)}
                                />
                                <button
                                  onClick={handleSendAdminMessage}
                                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg"
                                >
                                  Send Message
                                </button>
                              </div>
                            );
                          })()}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-6 py-2 bg-gray-800 text-white rounded-lg font-medium hover:bg-black transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    pending_admin_approval: "bg-amber-100 text-amber-700 border-amber-200",
    pending_vendor_approval: "bg-sky-100 text-sky-700 border-sky-200",
    accepted: "bg-green-100 text-green-700 border-green-200",
    confirmed: "bg-green-100 text-green-700 border-green-200",
    processing: "bg-violet-100 text-violet-700 border-violet-200",
    partially_accepted: "bg-violet-100 text-violet-700 border-violet-200",
    delivered: "bg-blue-100 text-blue-700 border-blue-200",
    rejected: "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <span
      className={`px-3 py-1 text-xs font-bold uppercase rounded-full border ${styles[status] || "bg-gray-100 text-gray-700"}`}
    >
      {formatOrderStatusLabel(status)}
    </span>
  );
};

const ActionButtons = ({
  order,
  setSelectedOrder,
  handleStatusChange,
  isMobile,
}) => {
  // কমন বাটন স্টাইল: একটু রাউন্ডেড এবং সফট ট্রানজিশন
  const btnBase =
    "relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300 group";

  return (
    <div className="flex items-center justify-end gap-3 min-w-max">
      {/* View Details Button - Blue Theme */}
      <button
        onClick={() => setSelectedOrder(order)}
        className={`${btnBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-200`}
        title="View Details"
      >
        <EyeIcon />
        {/* Tooltip (CSS Based) */}
        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
          View Details
        </span>
      </button>

      {/* Vertical Divider */}
      <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>

      <div className="flex items-center gap-2">
        {(order.status === "pending" ||
          order.status === "pending_admin_approval") && (
          <button
            onClick={() => handleStatusChange(order._id, "approved")}
            className={`${btnBase} bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white hover:shadow-lg hover:shadow-emerald-200`}
            title="Approve Order"
          >
            <CheckIcon />
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              Approve Order
            </span>
          </button>
        )}

        {/* Delivery Button - Indigo Theme */}
        {(order.status === "confirmed" || order.status === "accepted") && (
          <button
            onClick={() => handleStatusChange(order._id, "delivered")}
            className={`${btnBase} bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:shadow-lg hover:shadow-indigo-200`}
            title="Mark Delivered"
          >
            <TruckIcon />
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              Deliver
            </span>
          </button>
        )}

        {/* Reject Button - Rose/Red Theme */}
        {order.status !== "rejected" && order.status !== "delivered" && (
          <button
            onClick={() => handleStatusChange(order._id, "rejected")}
            className={`${btnBase} bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white hover:shadow-lg hover:shadow-rose-200`}
            title="Reject Order"
          >
            <XIcon />
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
              Reject
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminAllOrders;
