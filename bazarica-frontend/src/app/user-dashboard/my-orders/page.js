"use client";

import { Store, X } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useGetMyOrderQuery } from "../../../../redux/slices/orderApi/orderApi";
import OrdersSkeleton from "../../../Components/Common/OrdersSkeleton";

export default function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showFullTimeline, setShowFullTimeline] = useState({});
  const { data: session } = useSession();

  const { data, isLoading } = useGetMyOrderQuery(session?.user?.email, {
    skip: !session?.user?.email,
  });

  const orders = data?.orders || [];

  if (isLoading) return <OrdersSkeleton />;

  // ================= HELPERS =================

  const formatStatus = (status) => {
    return status
      ?.replaceAll("_", " ")
      ?.replace("order.", "")
      ?.replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getProgress = (status) => {
    if (!status) return 10;
    if (status.includes("pickup")) return 30;
    if (status.includes("hub")) return 50;
    if (status.includes("transit")) return 70;
    if (status.includes("delivery")) return 90;
    if (status.includes("delivered")) return 100;
    return 20;
  };

  const getCardStatus = (order) => {
    if (
      order.status === "pending" ||
      order.status === "pending_admin_approval"
    ) {
      return "Awaiting Bazarica Approval";
    }
    if (order.status === "pending_vendor_approval") {
      return "Awaiting Vendor Approval";
    }
    if (order.status === "accepted" || order.status === "confirmed") {
      return "Order Confirmed";
    }
    if (order.status === "delivered") {
      return "Delivered";
    }
    if (order.status === "rejected") return "Cancelled";
    if (
      order.status === "processing" ||
      order.status === "partially_accepted"
    ) {
      return "Vendor Review In Progress";
    }
    return "Pending";
  };

  const getShipmentStatusLabel = (order, shipment) => {
    if (
      order.status === "pending" ||
      order.status === "pending_admin_approval"
    ) {
      return "Awaiting Bazarica Approval";
    }
    if (order.status === "rejected") {
      return "Rejected";
    }
    if (shipment?.pathao?.orderStatus) {
      return formatStatus(shipment.pathao.orderStatus);
    }
    if (
      shipment?.status === "accepted" &&
      (order.status === "accepted" || order.status === "confirmed")
    ) {
      return "Order Confirmed";
    }
    if (shipment?.status === "accepted") {
      return "Vendor Confirmed";
    }
    if (order.status === "pending_vendor_approval") {
      return "Awaiting Vendor Approval";
    }
    if (
      order.status === "processing" ||
      order.status === "partially_accepted"
    ) {
      return "Vendor Review In Progress";
    }
    if (order.status === "delivered") {
      return "Delivered";
    }

    return formatStatus(shipment?.status || order.status);
  };

  const getShipmentProgress = (order, shipment) => {
    if (
      order.status === "pending" ||
      order.status === "pending_admin_approval"
    ) {
      return 10;
    }
    if (order.status === "pending_vendor_approval") {
      return 25;
    }
    if (order.status === "delivered") {
      return 100;
    }
    if (shipment?.pathao?.orderStatus) {
      return getProgress(shipment.pathao.orderStatus);
    }
    if (shipment?.status === "accepted") {
      return 45;
    }

    return 20;
  };

  const shipments = Object.values(
    (selectedOrder?.items || []).reduce((acc, item) => {
      if (!acc[item.vendorEmail]) {
        // find existing shipment for this vendor
        const existingShipment = selectedOrder?.shipments?.find(
          (s) => s.vendorEmail === item.vendorEmail,
        );

        acc[item.vendorEmail] = {
          vendorEmail: item.vendorEmail,
          vendorName: item.vendorName,
          items: [],
          status: existingShipment?.status || "pending",
          createdAt: existingShipment?.createdAt || selectedOrder.createdAt,
          pathao: existingShipment?.pathao || {},
        };
      }

      acc[item.vendorEmail].items.push(item);
      return acc;
    }, {}),
  );

  return (
    <div className="min-h-screen px-2 md:px-0 pt-3 pb-10">
      <h1 className="text-xl md:text-2xl font-bold mb-5 text-center">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <p className="text-gray-500 text-center">You have no orders yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {orders.map((order) => {
            const firstItem = order.items?.[0];
            const moreCount =
              order.items?.length > 1 ? order.items.length - 1 : 0;

            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition p-3 flex flex-col"
              >
                {/* HEADER */}
                <div className="flex justify-between items-center mb-2">
                  <p className="text-[10px] text-gray-400">
                    #{order._id.slice(-6)}
                  </p>

                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {getCardStatus(order)}
                  </span>
                </div>

                {/* IMAGE */}
                <div className="relative h-32 md:h-40 rounded-lg overflow-hidden mb-2">
                  <img
                    src={firstItem?.imageUrl}
                    alt={firstItem?.name || "Order item"}
                    className="w-full h-full object-cover"
                  />
                  {moreCount > 0 && (
                    <span className="absolute bottom-1 right-1 text-[10px] bg-black/60 text-white px-2 py-0.5 rounded">
                      +{moreCount}
                    </span>
                  )}
                </div>

                {/* NAME */}
                <p className="text-xs font-medium line-clamp-2">
                  {firstItem?.name}
                </p>

                <p className="text-[10px] text-gray-400 mt-1">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>

                {/* BUTTON */}
                <Dialog>
                  <DialogTrigger asChild>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="mt-2 text-xs bg-primary text-white py-2 rounded-xl"
                    >
                      View Details
                    </button>
                  </DialogTrigger>

                  <DialogContent className=" max-w-2xl md:max-w-3xl p-2  md:p-4 w-full ">
                    <DialogHeader>
                      <DialogTitle>Order Details</DialogTitle>
                    </DialogHeader>

                    {selectedOrder && (
                      <div className="space-y-3 md:max-h-[78vh] max-h-[74vh] overflow-y-auto">
                        {/* CUSTOMER INFO */}
                        <div className="bg-linear-to-r from-gray-50 to-white border rounded-2xl p-4">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-bold text-gray-800">
                              Customer Information
                            </p>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                👤
                              </div>
                              <div>
                                <p className="text-gray-400 text-[10px]">
                                  Name
                                </p>
                                <p className="font-semibold text-gray-800">
                                  {selectedOrder.customer?.name || "N/A"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                📞
                              </div>
                              <div>
                                <p className="text-gray-400 text-[10px]">
                                  Phone
                                </p>
                                <p className="font-semibold text-gray-800">
                                  {selectedOrder.customer?.phone || "N/A"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                📍
                              </div>
                              <div>
                                <p className="text-gray-400 text-[10px]">
                                  Address
                                </p>
                                <p className="font-semibold text-gray-800 line-clamp-2">
                                  {selectedOrder.customer?.address || "N/A"}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/*  SAFE SHIPMENTS FIX */}
                        {shipments.map((shipment, index) => {
                          const fullTimeline = [
                            {
                              status: "order_placed",
                              message: "Order Placed",
                              time: shipment.createdAt,
                            },
                            ...([
                              "pending",
                              "pending_admin_approval",
                              "rejected",
                            ].includes(selectedOrder?.status)
                              ? []
                              : [
                                  {
                                    status: "bazarica_approved",
                                    message: "Bazarica Approved",
                                    time: null,
                                  },
                                ]),
                            ...(shipment.status === "accepted"
                              ? [
                                  {
                                    status: "vendor_approved",
                                    message: "Vendor Approved",
                                    time:
                                      shipment.updatedAt || shipment.createdAt,
                                  },
                                  ...(shipment?.pathao?.history || []),
                                ]
                              : []),
                          ];

                          const reversedTimeline = [...fullTimeline].reverse();

                          const visibleTimeline = showFullTimeline[index]
                            ? reversedTimeline
                            : reversedTimeline.slice(0, 2);

                          const subtotal = shipment.items.reduce(
                            (sum, i) => sum + i.price * i.quantity,
                            0,
                          );

                          const progress = getShipmentProgress(
                            selectedOrder,
                            shipment,
                          );

                          const vendorEmail = shipment?.items?.[0]?.vendorEmail;

                          const deliveryInfo =
                            selectedOrder?.delivery?.breakdown?.find(
                              (d) => d.vendorEmail === vendorEmail,
                            )?.deliveryInfo;

                          const delivery =
                            selectedOrder?.delivery?.breakdown?.find(
                              (d) => d.vendorEmail === vendorEmail,
                            )?.deliveryCharge || 0;

                          // const orderStatus = shipment?.pathao?.orderStatus?.toLowerCase();

                          // const isReturnable =
                          //     orderStatus?.includes("delivered") ||
                          //     orderStatus?.includes("returned");

                          // Test

                          return (
                            <div
                              key={index}
                              className="border rounded-2xl p-4 mb-4 bg-white shadow-sm"
                            >
                              {/* HEADER */}
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="text-sm font-bold flex gap-1 items-center">
                                    <Store className="h-4 w-4 text-primary"></Store>
                                    {shipment.items?.[0]?.vendorName}
                                  </p>
                                  <p className="text-[10px] text-gray-400">
                                    {shipment.items.length} item(s)
                                  </p>
                                </div>

                                <span
                                  className={`text-[10px] px-2 py-1 rounded-full font-medium
    ${
      shipment.status === "pending"
        ? "bg-yellow-100 text-yellow-700"
        : shipment.status === "accepted"
          ? "bg-green-100 text-green-700"
          : "bg-gray-100 text-gray-600"
    }`}
                                >
                                  {order.status === "pending"
                                    ? "Awaiting Bazarica Approval"
                                    : getShipmentStatusLabel(order, shipment)}
                                </span>
                              </div>

                              {deliveryInfo?.dateRange && (
                                <div className="mt-3 p-2 rounded-xl bg-gray-50 border text-xs">
                                  <p className="font-semibold text-gray-700 mb-1">
                                    Estimated delivery on
                                  </p>

                                  <p className="text-blue-500 font-semibold">
                                    {new Date(
                                      deliveryInfo.dateRange.from,
                                    ).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "long",
                                    })}{" "}
                                    -{" "}
                                    {new Date(
                                      deliveryInfo.dateRange.to,
                                    ).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "long",
                                    })}
                                  </p>
                                </div>
                              )}
                              {/* PROGRESS */}
                              <div className="mt-3 rounded-full">
                                <div className="w-full h-1.5 bg-gray-100 rounded-full">
                                  <div
                                    className="h-full bg-primary rounded-full transition-all"
                                    style={{ width: `${progress}%` }}
                                  />
                                </div>
                              </div>

                              {/* ITEMS */}
                              <div className="mt-3 space-y-2">
                                {shipment.items.map((item, i) => {
                                  const shipmentData =
                                    selectedOrder?.shipments?.find(
                                      (s) => s.vendorEmail === item.vendorEmail,
                                    );

                                  const status =
                                    shipmentData?.status?.toLowerCase();

                                  const isReturnable =
                                    // status === "accepted" || // test
                                    status === "delivered" ||
                                    status === "returned";

                                  return (
                                    <div
                                      key={i}
                                      className="flex gap-3 bg-gray-50 p-2 rounded-xl"
                                    >
                                      <img
                                        src={item.imageUrl}
                                        alt={item.name || "Ordered item"}
                                        className="w-12 h-12 rounded-lg object-cover"
                                      />
                                      <div className="text-xs">
                                        <p className="font-medium">
                                          {item.name}
                                        </p>

                                        <p className="text-gray-400">
                                          Qty: {item.quantity}
                                        </p>

                                        {/* COLOR */}
                                        {item?.color && (
                                          <p className="text-gray-400">
                                            Color:{" "}
                                            <span className="text-gray-700">
                                              {item.color}
                                            </span>
                                          </p>
                                        )}

                                        {/* SIZE */}
                                        {item?.size && (
                                          <p className="text-gray-400">
                                            Size:{" "}
                                            <span className="text-gray-700">
                                              {item.size}
                                            </span>
                                          </p>
                                        )}

                                        {/* PRICE */}
                                        <p className="text-gray-400 flex gap-1">
                                          Price:
                                          <span className="text-green-600">
                                            <span className="font-extrabold mr-0.5">
                                              ৳
                                            </span>
                                            {item.price}
                                          </span>
                                        </p>

                                        {isReturnable && (
                                          <Link
                                            href={`/user-dashboard/reports/${selectedOrder._id}?productId=${item.productId}`}
                                            className="mt-2 inline-block text-[10px] border border-red-500 bg-primary text-white px-3 py-1 rounded-full"
                                          >
                                            Return / Refund
                                          </Link>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* TIMELINE */}
                              <div className="mt-4 relative space-y-6">
                                {/* Vertical Center Line */}
                                <div className="absolute left-2 top-1 bottom-1 w-px bg-gray-200" />

                                {visibleTimeline.map((step, idx) => {
                                  const isLatest = idx === 0;

                                  return (
                                    <div
                                      key={idx}
                                      className="relative flex gap-3"
                                    >
                                      {/* DOT */}
                                      <div className="relative z-10 flex items-center justify-center w-4 h-4">
                                        {/* SHADOW (perfect circle) */}
                                        {isLatest && (
                                          <span className="absolute w-3.5 h-3.5 rounded-full bg-red-500/40 animate-ping"></span>
                                        )}

                                        {/* DOT */}
                                        <div
                                          className={`w-3 h-3 rounded-full ${
                                            isLatest
                                              ? "bg-red-500"
                                              : "bg-gray-300"
                                          }`}
                                        />
                                      </div>
                                      {/* CONTENT */}
                                      <div className="flex-1 pb-2">
                                        <p
                                          className={`text-xs font-semibold ${
                                            isLatest
                                              ? "text-red-500"
                                              : "text-gray-700"
                                          }`}
                                        >
                                          {step.message ||
                                            formatStatus(step.status)}
                                        </p>

                                        <p className="text-[10px] text-gray-400">
                                          {step.time
                                            ? new Date(
                                                step.time,
                                              ).toLocaleString()
                                            : ""}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* BUTTON */}
                                {reversedTimeline.length > 2 && (
                                  <div className="text-center ">
                                    <button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        setShowFullTimeline((prev) => ({
                                          ...prev,
                                          [index]: !prev[index],
                                        }))
                                      }
                                      className="px-2 py-1 text-[10px] border border-primary/40 rounded-full text-gray-600  "
                                    >
                                      {showFullTimeline[index]
                                        ? "Hide Details"
                                        : "Delivery Details"}
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* SUMMARY */}
                              <div className="border-t mt-3 pt-3 text-xs md:text-sm">
                                <div className="flex justify-between text-gray-500">
                                  <span>Subtotal</span>
                                  <span className="flex gap-0.5">
                                    <span className="font-extrabold">৳</span>
                                    {subtotal}
                                  </span>
                                </div>

                                <div className="flex justify-between text-gray-500">
                                  <span>Delivery Fee</span>
                                  <span className="flex gap-0.5">
                                    <span className="font-extrabold">৳</span>
                                    {delivery}
                                  </span>
                                </div>

                                <div className="flex justify-between font-bold text-green-600 border-t pt-1">
                                  <span>Total</span>
                                  <span className="flex gap-0.5">
                                    <span className="font-extrabold">৳</span>
                                    {subtotal + delivery}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        <DialogClose asChild>
                          <button className="w-full py-2 bg-gray-200 rounded">
                            <X className="inline w-4 h-4 mr-1" />
                            Close
                          </button>
                        </DialogClose>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
