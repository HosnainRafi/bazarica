"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Eye, X } from "lucide-react";
import { MdReport } from "react-icons/md";
import Link from "next/link";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { useGetMyOrderQuery } from "../../../../redux/slices/orderApi/orderApi";
import OrdersSkeleton from "../../../Components/Common/OrdersSkeleton";

export default function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { data: session } = useSession();
  const { data, isLoading } = useGetMyOrderQuery(session?.user?.email, {
    skip: !session?.user?.email,
  });

  const orders = data?.orders;
  console.log(orders);

  const formatDate = (str) => {
    try {
      return new Date(str).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  if (isLoading) return <OrdersSkeleton />;

  return (
    <div className="min-h-screen md:px-0 px-2 pt-3 md:pt-0 pb-17 md:pb-10">
      <h1 className="text-xl md:text-2xl font-bold  mb-5 text-center ">
        My Orders
      </h1>

      {orders?.length === 0 ? (
        <p className="text-gray-500 text-center">You have no orders yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {orders?.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl shadow border hover:shadow-md transition p-3 sm:p-4 flex flex-col justify-between"
            >
              <div className="flex justify-between items-center mb-1">
                <p className="text-[9px] sm:text-sm text-primary font-medium">
                  Order ID:{" "}
                  <span className="text-gray-600 font-normal">
                    {order.trackingId}
                  </span>
                </p>
                <Link href={`/user-dashboard/reports/${order._id}`}>
                  <MdReport className="text-red-500 text-sm sm:text-base" />
                </Link>
              </div>

              <div className="rounded-lg overflow-hidden border bg-gray-100 mb-3 h-32 sm:h-44 w-full">
                <img
                  src={order?.productDetails?.imageUrl}
                  alt={order?.productDetails?.name || "Product"}
                  className="w-full h-full object-cover"
                />
              </div>

              <h3 className="text-sm sm:text-md font-semibold text-gray-800 mb-1 line-clamp-2">
                {order.productDetails?.name || "Unnamed Product"}
              </h3>

              <div className="mb-2">
                {/* <span
        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase mb-1 ${
            order.productDetails?.status === 'delivered'
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-600 animate-pulse'
        }`}
    >
        {order.productDetails?.status || 'Pending'}
    </span> */}

                {/* একদম শেষ আপডেট মেসেজটি এখানে দেখাবে */}
                <p className="text-[10px] text-primary font-medium line-clamp-1 bg-primary/5 p-1 rounded border border-primary/10">
                  {order.statusHistory?.length > 0
                    ? order.statusHistory[0].message_bn ||
                      order.statusHistory[0].status
                    : "Pending"}
                </p>
              </div>

              <p className="text-[10px] sm:text-xs text-gray-500 mb-3">
                Order Date:{" "}
                {order.createdAt ? formatDate(order.createdAt) : "N/A"}
              </p>

              <Dialog>
                <DialogTrigger asChild>
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="w-full px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-sm bg-primary text-white rounded-xl hover:bg-primary/90 transition flex items-center justify-center gap-1 sm:gap-2"
                  >
                    <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                    View Details
                  </button>
                </DialogTrigger>

                <DialogContent className="max-w-3xl w-full">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-semibold">
                      Order Details
                    </DialogTitle>
                  </DialogHeader>

                  {selectedOrder && (
                    <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-1">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="w-full border rounded overflow-hidden bg-gray-100">
                          {selectedOrder.productDetails?.imageUrl ? (
                            <img
                              src={selectedOrder.productDetails.imageUrl}
                              alt="Product"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="h-40 flex justify-center items-center text-gray-400">
                              No Image
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 text-gray-700 text-[12px] sm:text-sm">
                          <p>
                            <strong>Name:</strong>{" "}
                            {selectedOrder.productDetails?.name}
                          </p>
                          <p>
                            <strong>Category:</strong>{" "}
                            {selectedOrder.productDetails?.category}
                          </p>
                          <p>
                            <strong>Brand:</strong>{" "}
                            {selectedOrder.productDetails?.brand}
                          </p>
                          <p>
                            <strong>SKU:</strong>{" "}
                            {selectedOrder.productDetails?.sku}
                          </p>
                          <p>
                            <strong>Price:</strong> $
                            {selectedOrder.productDetails?.price}
                          </p>
                          {selectedOrder.productDetails?.originalPrice && (
                            <p>
                              <strong>Original:</strong> $
                              {selectedOrder.productDetails.originalPrice}
                            </p>
                          )}
                          <p>
                            <strong>Status:</strong>{" "}
                            {selectedOrder.productDetails?.status}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 text-gray-600 text-[12px] sm:text-sm">
                        <p>
                          <strong>Quantity:</strong> {selectedOrder.quantity}
                        </p>
                        <p>
                          <strong>Size:</strong> {selectedOrder.size || "N/A"}
                        </p>
                        <p>
                          <strong>Color:</strong> {selectedOrder.color || "N/A"}
                        </p>
                        <p>
                          <strong>Delivery Method:</strong>{" "}
                          {selectedOrder.deliveryMethod}
                        </p>
                        <p>
                          <strong>Delivery Charge:</strong> $
                          {selectedOrder.deliveryCharge}
                        </p>
                        <p>
                          <strong>Total:</strong> ${selectedOrder.totalCost}
                        </p>
                      </div>

                      <div className="pt-4 border-t text-gray-600 space-y-1 text-[12px] sm:text-sm">
                        <p>
                          <strong>Customer:</strong>{" "}
                          {selectedOrder.customer?.name},{" "}
                          {selectedOrder.customer?.phone}
                        </p>
                        <p>
                          <strong>Email:</strong>{" "}
                          {selectedOrder.customer?.email}
                        </p>
                        <p>
                          <strong>Address:</strong>{" "}
                          {selectedOrder.customer?.address},{" "}
                          {selectedOrder.customer?.upazila},{" "}
                          {selectedOrder.customer?.district}
                        </p>
                        {selectedOrder.customer?.comment && (
                          <p>
                            <strong>Note:</strong>{" "}
                            {selectedOrder.customer.comment}
                          </p>
                        )}
                      </div>

                      {/* --- Tracking Timeline Section Start --- */}
                      <div className="pt-6 border-t mt-6">
                        <div className="flex items-center justify-between mb-5">
                          <h4 className="text-sm font-bold flex items-center gap-2 text-primary">
                            <span className="w-1.5 h-4 bg-primary rounded-full inline-block"></span>
                            Delivery Timeline
                          </h4>
                          <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-mono">
                            Tracking ID: {selectedOrder.trackingId}
                          </span>
                        </div>

                        {selectedOrder.statusHistory &&
                        selectedOrder.statusHistory.length > 0 ? (
                          <div className="relative space-y-6 pl-4 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gray-100">
                            {selectedOrder.statusHistory.map((step, idx) => (
                              <div key={idx} className="relative flex gap-4">
                                {/* Timeline dot logic */}
                                <div
                                  className={`w-3 h-3 rounded-full mt-1.5 z-10 border-2 border-white shadow-sm transition-colors ${
                                    idx === 0
                                      ? "bg-primary ring-4 ring-primary/10 scale-110"
                                      : "bg-gray-300"
                                  }`}
                                />

                                <div
                                  className={`flex-1 p-3 rounded-2xl border transition-all ${
                                    idx === 0
                                      ? "bg-white border-primary/20 shadow-[0_4px_12px_rgba(0,0,0,0.03)]"
                                      : "bg-gray-50/50 border-transparent opacity-80"
                                  }`}
                                >
                                  <div className="flex justify-between items-start">
                                    <p
                                      className={`text-[12px] font-bold leading-tight ${idx === 0 ? "text-primary" : "text-gray-700"}`}
                                    >
                                      {step.message_en ||
                                        step.message ||
                                        step.status}
                                    </p>
                                    <span className="text-[9px] text-gray-400 whitespace-nowrap ml-2">
                                      {new Date(step.time).toLocaleTimeString(
                                        "en-US",
                                        { hour: "2-digit", minute: "2-digit" },
                                      )}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-gray-400 mt-1">
                                    {new Date(step.time).toLocaleDateString(
                                      "en-US",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      },
                                    )}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center p-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                              <Eye className="w-5 h-5 text-gray-400" />
                            </div>
                            <p className="text-[11px] text-gray-500 leading-relaxed italic max-w-[200px] mx-auto">
                              Tracking details will appear here once your order
                              is picked up by our delivery partner.
                            </p>
                          </div>
                        )}
                      </div>
                      {/* --- Tracking Timeline Section End --- */}

                      <DialogClose asChild>
                        <button className="mt-4 flex items-center gap-2 text-sm px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-800">
                          <X className="w-4 h-4" />
                          Close
                        </button>
                      </DialogClose>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
