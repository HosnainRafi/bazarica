"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import axios from "axios";
import { Check, Eye, XCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRef, useState } from "react";
import Swal from "sweetalert2";
import {
  useGetVendorOrdersQuery,
  useUpdateOrderMutation,
} from "../../../../../redux/slices/orderApi/orderApi";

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

  return labels[status] || "Pending";
};

export default function VendorOrdersPage() {
  const { data: session } = useSession();
  const vendorId = session?.user?.id;
  const vendorEmail = session?.user?.email;
  const { data, isLoading, isError, refetch } = useGetVendorOrdersQuery(
    vendorId,
    {
      skip: !vendorId,
    },
  );

  const printRef = useRef(null);

  //  FIX HERE
  const orders = Array.isArray(data?.orders) ? data.orders : [];
  console.log("Vendor Orders Data:", data);
  const [updateOrder] = useUpdateOrderMutation();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showFullTimeline, setShowFullTimeline] = useState(false);

  const handleAccept = async (order) => {
    try {
      const approvalResponse = await updateOrder({
        orderId: order._id,
        data: {
          vendorEmail: order.vendorEmail || session?.user?.email,
          status: "accepted",
        },
      });

      if (approvalResponse.error) {
        alert(
          approvalResponse.error?.data?.message || "Failed to confirm order",
        );
        return;
      }

      const parcelPayload = {
        store_id: order.vendorItems[0]?.storeId,

        merchant_order_id: `${order._id}_${order.vendorEmail}`,

        recipient_name: order.customer.name,
        recipient_phone: order.customer.phone,
        recipient_address: order.customer.address,

        recipient_city: Number(order.customer.city_id),
        recipient_zone: Number(order.customer.zone_id),
        recipient_area: Number(order.customer.area_id),

        delivery_type: 48,
        item_type: 2,

        special_instruction: "Handle with care",

        item_quantity: order.vendorItems.length,
        item_weight: Number(order.matchedDelivery[0]?.totalWeight),

        item_description: order.vendorItems
          .map((item) => `${item.name} x${item.quantity}`)
          .join(", "),

        amount_to_collect: order.vendorTotal,
      };

      const res = await axios.post("/api/create-order-pathao", parcelPayload);

      if (!res.data.success) {
        alert("Courier API failed");
        return;
      }

      const pathaoData = res.data.data.data;

      const shipmentResponse = await updateOrder({
        orderId: order._id,
        data: {
          vendorEmail: order.vendorEmail || session?.user?.email,
          status: "accepted",
          shipmentUpdate: {
            consignmentId: pathaoData.consignment_id,
            merchantOrderId: pathaoData.merchant_order_id,
            orderStatus: pathaoData.order_status,
            deliveryFee: pathaoData.delivery_fee,
          },
        },
      });

      if (shipmentResponse.error) {
        alert(shipmentResponse.error?.data?.message || "Courier update failed");
        return;
      }

      refetch();
      alert("Order confirmed and courier created");
    } catch (err) {
      console.error(err);
      alert("Failed to confirm order");
    }
  };

  const handlePrint = (order) => {
    const win = window.open("", "", "width=500,height=700");

    win.document.write(`
    <html>
      <head>
        <title>Shipping Label - ${order._id}</title>
        <style>
          body { font-family: 'Arial', sans-serif; margin: 0; padding: 10px; }
          .label-wrapper { border: 2px solid #000; width: 380px; margin: auto; overflow: hidden; }
          
          /* Header */
          .top-header { display: flex; border-bottom: 2px solid #000; }
          .top-header div { flex: 1; text-align: center; padding: 5px; font-weight: bold; border-right: 1px solid #000; font-size: 12px; }
          .top-header div:last-child { border-right: none; }

          /* Barcode Placeholder */
          .barcode-box { text-align: center; padding: 15px 5px; border-bottom: 2px solid #000; }
          .barcode-img { width: 90%; height: 60px; background: repeating-linear-gradient(90deg, #000, #000 2px, #fff 2px, #fff 4px); margin-bottom: 5px; }
          .tracking-text { font-size: 14px; font-weight: bold; margin-top: 5px; }

          /* Daraz/Brand Section */
          .brand-row { display: flex; border-bottom: 2px solid #000; min-height: 100px; }
          .brand-logo { width: 60%; display: flex; flex-direction: column; align-items: center; justify-content: center; border-right: 2px solid #000; font-size: 28px; font-weight: 900; }
          .brand-logo small { font-size: 10px; font-weight: normal; }
          
          .info-table { width: 40%; font-size: 11px; font-weight: bold; }
          .info-table div { border-bottom: 1px solid #000; padding: 4px 8px; text-align: center; }
          .info-table div:last-child { border-bottom: none; }

          /* Order Number Section */
          .order-id-bar { padding: 5px; text-align: center; border-bottom: 2px solid #000; font-weight: bold; font-size: 13px; }
          .dates { display: flex; border-bottom: 2px solid #000; font-size: 9px; }
          .dates div { flex: 1; padding: 4px; border-right: 1px solid #000; }

          /* Address Section */
          .address-container { display: flex; padding: 8px; font-size: 11px; line-height: 1.4; }
          .qr-placeholder { width: 80px; height: 80px; border: 1px solid #000; margin-right: 10px; display: flex; align-items: center; justify-content: center; font-size: 9px; text-align: center; }
          .addr-details { flex: 1; }
          .sender-box { border-top: 1px solid #000; margin-top: 5px; padding-top: 5px; }

          @media print {
            body { padding: 0; }
            .label-wrapper { border: 2px solid #000; }
          }
        </style>
      </head>
      <body>
        <div class="label-wrapper">
          <div class="top-header">
            <div>Sales_order</div>
            <div>marketplace</div>
          </div>

          <div class="barcode-box">
             <div class="barcode-img"></div>
             <div class="tracking-text">Order Number: ${order.vendorTrackingId || "N/A"}</div>
          </div>

          <div class="brand-row">
            <div class="brand-logo">
              Bazarica
              <small>Order# ${order._id.slice(-6)}</small>
            </div>
            <div class="info-table">
              <div>STANDARD</div>
              <div>0.5 KG</div>
              <div>HOME</div>
              <div>Non-COD</div>
              <div>BDT 0</div>
            </div>
          </div>

          

          <div class="dates">
            <div>Order Creation Date: ${new Date().toLocaleDateString()}</div>
            <div style="border-right:none">Print Date: ${new Date().toLocaleDateString()}</div>
          </div>

          <div class="address-container">
            <div class="qr-placeholder">Your shopping Patner <br/> BAZARICA</div>
            <div class="addr-details">
              <strong>Recipient:</strong> ${order.customer.name}<br/>
              ${order.customer.address}<br/>
              Karachi - Garden (Area)<br/>
             
              
              <div class="sender-box">
                <strong>Sender:</strong> ${order.vendorItems[0]?.storeName || "Bazarica Vendor"}<br/>
                Dhaka, Bangladesh
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);

    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 500);
  };
  console.log("orders", orders);

  // status

  const statusBadge = (status) => {
    if (status === "accepted")
      return <Badge className="bg-green-100 text-green-700">Approved</Badge>;
    if (status === "rejected")
      return <Badge className="bg-red-100 text-red-700">Rejected</Badge>;
    return <Badge className="bg-yellow-100 text-yellow-700">Pending</Badge>;
  };

  const orderStageBadge = (status) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700",
      pending_admin_approval: "bg-amber-100 text-amber-700",
      pending_vendor_approval: "bg-sky-100 text-sky-700",
      accepted: "bg-green-100 text-green-700",
      confirmed: "bg-green-100 text-green-700",
      partially_accepted: "bg-violet-100 text-violet-700",
      processing: "bg-violet-100 text-violet-700",
      delivered: "bg-blue-100 text-blue-700",
      rejected: "bg-red-100 text-red-700",
    };

    return (
      <Badge className={styles[status] || "bg-gray-100 text-gray-700"}>
        {formatOrderStatusLabel(status)}
      </Badge>
    );
  };

  const isFinalized = (status) => {
    return status === "accepted" || status === "rejected";
  };

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Error loading orders</p>;

  return (
    <div className="p-2  space-y-2.5">
      <h1 className="text-2xl font-bold">Vendor Orders</h1>

      {orders.map((order) => {
        const vendorShipmentArr = order.shipments?.filter(
          (s) => s.vendorEmail === (order.vendorEmail || session?.user?.email),
        );
        const vendorShipment = vendorShipmentArr?.[0];

        const shipmentStatus = vendorShipment?.status;
        const pathaoStatus = vendorShipment?.pathao?.orderStatus;
        const trackingId = vendorShipment?.pathao?.consignmentId;
        const pathaoHistory = vendorShipment?.pathao?.history || [];
        const isAccepted = vendorShipment?.status === "accepted";

        const fullTimeline = isAccepted
          ? [
              {
                status: "seller_packed",
                message: "Seller Packed",
                time: vendorShipment?.createdAt,
              },
              ...pathaoHistory,
            ]
          : [];
        const reversedTimeline = [...fullTimeline].reverse();
        // toggle logic
        const visibleTimeline = showFullTimeline
          ? reversedTimeline
          : reversedTimeline.slice(0, 2);
        const isAwaitingAdminApproval =
          order.status === "pending" ||
          order.status === "pending_admin_approval";
        const vendorIsFinalized = isFinalized(shipmentStatus);
        const canReviewOrder =
          !isAwaitingAdminApproval &&
          !vendorIsFinalized &&
          order.status !== "rejected" &&
          order.status !== "delivered";

        return (
          <div key={order._id} className="bg-white border rounded-xl  p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold">Order #{order._id.slice(-6)}</p>
                <p className="text-sm text-gray-500">
                  {order.vendorItems.length} item(s)
                </p>
              </div>

              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="text-gray-400">Order:</span>
                  {orderStageBadge(order.status)}
                </div>

                {/* Vendor Status */}
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="text-gray-400">Vendor:</span>
                  {statusBadge(shipmentStatus)}
                </div>

                {/* Pathao Status */}
                {pathaoStatus && (
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="text-gray-400">Delivery:</span>
                    <Badge className="bg-purple-100 text-purple-700">
                      {pathaoStatus.replaceAll("_", " ")}
                    </Badge>
                  </div>
                )}
              </div>
            </div>

            {/* PRODUCTS */}
            <div className="mt-4 space-y-2">
              {order.vendorItems.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3 items-center border rounded p-2"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-14 h-14 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500 font-semibold flex gap-0.5">
                      Qty: {item.quantity} |{" "}
                      <span className="font-extrabold text-gray-500">৳</span>
                      {item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* {
           console.log(order.matchedDelivery[0].totalWeight, "total weight")
        } */}

            {/* ACTIONS */}
            <div className="flex gap-2 mt-4">
              {canReviewOrder && (
                <div className="flex gap-2 ">
                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white mt-2"
                    onClick={() => {
                      Swal.fire({
                        title: "Accept this order?",
                        text: "Courier will be created automatically.",
                        icon: "question",
                        showCancelButton: true,
                        confirmButtonColor: "#23DE4E",
                        cancelButtonColor: "#ABABAB",
                        confirmButtonText: "Yes, Accept",
                      }).then((result) => {
                        if (result.isConfirmed) {
                          handleAccept(order);
                        }
                      });
                    }}
                  >
                    <Check className="w-3.5 h-3.5 mr-0.5" /> Accept
                  </Button>

                  <Button
                    variant="destructive"
                    className="flex gap-0 mt-2"
                    onClick={() => {
                      Swal.fire({
                        title: "Reject this order?",
                        text: "This action cannot be undone.",
                        icon: "warning",
                        showCancelButton: true,
                        confirmButtonColor: "#dc2626",
                        cancelButtonColor: "#6b7280",
                        confirmButtonText: "Yes, Reject",
                      }).then((result) => {
                        if (result.isConfirmed) {
                          updateOrder({
                            orderId: order._id,
                            data: {
                              vendorEmail:
                                order.vendorEmail || session?.user?.email,
                              status: "rejected",
                            },
                          }).then(refetch);

                          Swal.fire(
                            "Rejected!",
                            "Order has been rejected.",
                            "success",
                          );
                        }
                      });
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              )}

              {isAwaitingAdminApproval && (
                <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  Waiting for Bazarica approval before vendor confirmation.
                </div>
              )}

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex mt-2 ">
                    <Eye className="w-3.5 h-3.5 mr-1" /> View
                  </Button>
                </DialogTrigger>
                <DialogContent className=" md:max-w-2xl max-w-xl max-h-[76vh] md:max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Order Details</DialogTitle>
                  </DialogHeader>

                  <div ref={printRef} className="space-y-2 text-sm">
                    <div className="bg-white border border-primary/30 rounded-xl p-4 space-y-2 ">
                      {/* HEADER */}
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-800">
                          Order Summary
                        </h3>

                        {order.vendorTrackingId && (
                          <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500">
                            Tracking: {order.vendorTrackingId}
                          </span>
                        )}
                      </div>

                      {/* CUSTOMER INFO */}
                      <div className="space-y-1 text-[12px]">
                        <p className="flex justify-between">
                          <span className="text-gray-500">Customer</span>
                          <span className="font-medium text-gray-800">
                            {order.customer.name}
                          </span>
                        </p>

                        <p className="flex justify-between">
                          <span className="text-gray-500">Address</span>
                          <span className="text-right text-gray-700 max-w-[200px]">
                            {order.customer.address}
                          </span>
                        </p>

                        <p className="flex justify-between border-t pt-2 mt-2">
                          <span className="text-gray-500">Total</span>
                          <span className="font-bold flex gap-0.5 text-green-600">
                            <span className="font-extrabold">৳</span>
                            {order.vendorSubtotal}
                          </span>
                        </p>
                      </div>

                      {/* MERCHANT ORDER ID (IMPORTANT PART) */}
                      {order.shipments?.length > 0 && (
                        <div className="bg-gray-50 border rounded-lg p-3 text-[11px] space-y-1">
                          <p className="text-primary/70 font-medium">
                            {" "}
                            Reference
                          </p>

                          <p className="text-gray-700">
                            <span className="text-gray-400">
                              Merchant Order ID:
                            </span>{" "}
                            <span className="font-mono font-semibold">
                              {order.shipments?.[0]?.pathao?.merchantOrderId ||
                                "N/A"}
                            </span>
                          </p>

                          <p className="text-gray-700">
                            <span className="text-gray-400">
                              Consignment ID:
                            </span>{" "}
                            <span className="font-mono font-semibold">
                              {order.shipments?.[0]?.pathao?.consignmentId ||
                                "N/A"}
                            </span>
                          </p>

                          <p className="text-gray-700">
                            <span className="text-gray-400">
                              Current Status:
                            </span>{" "}
                            <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 text-[10px]">
                              {order.shipments?.[0]?.pathao?.orderStatus?.replaceAll(
                                "_",
                                " ",
                              ) || "Not Created"}
                            </span>
                          </p>
                        </div>
                      )}

                      {/* ITEMS */}
                      <div className="border-t pt-3 space-y-2">
                        <p className="text-[11px] text-gray-500 font-medium">
                          Items
                        </p>

                        {order.vendorItems.map((item, i) => (
                          <div
                            key={i}
                            className="flex justify-between items-center text-[12px] bg-gray-50 p-2 rounded-lg"
                          >
                            <div className="flex-1">
                              <p className="font-medium text-gray-800">
                                {item.name}
                              </p>
                              <p className="text-[10px] text-gray-500">
                                Qty: {item.quantity}
                              </p>
                              <p className="text-[10px] text-gray-500 flex gap-0.5 items-center">
                                Price:{" "}
                                <span className="font-extrabold text-[9px]">
                                  ৳
                                </span>
                                {item.price}
                              </p>
                            </div>

                            <p className="font-semibold text-gray-800 flex gap-0.5">
                              <span className="font-extrabold">৳</span>
                              {item.price * item.quantity}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button
                      onClick={() => handlePrint(order)}
                      className="mt-3 w-full"
                    >
                      Print Shipping Label
                    </Button>
                    <div className="pt-6 border-t mt-6">
                      <div className="flex items-center justify-between mb-5">
                        <h4 className="text-sm font-bold flex items-center gap-2 text-primary">
                          <span className="w-1.5 h-4 bg-primary rounded-full inline-block"></span>
                          Delivery Timeline
                        </h4>
                        <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500 font-mono">
                          Tracking ID: {order.vendorTrackingId}
                        </span>
                      </div>

                      {isAccepted && visibleTimeline.length > 0 ? (
                        <div className="relative space-y-6 pl-4 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-gray-100">
                          {visibleTimeline.map((step, idx) => {
                            const label =
                              step.message ||
                              step.message_en ||
                              step.status
                                ?.replaceAll("_", " ")
                                .replace(/\b\w/g, (c) => c.toUpperCase());

                            return (
                              <div key={idx} className="relative flex gap-4">
                                {/* DOT */}
                                <div
                                  className={`w-3 h-3 rounded-full mt-1.5 z-10 border-2 border-white shadow-sm ${
                                    idx === 0
                                      ? "bg-primary ring-4 ring-primary/10 scale-110"
                                      : "bg-gray-300"
                                  }`}
                                />

                                {/* CARD */}
                                <div
                                  className={`flex-1 p-3 rounded-2xl border ${
                                    idx === 0
                                      ? "bg-white border-primary/20 shadow"
                                      : "bg-gray-50/50"
                                  }`}
                                >
                                  <div className="flex justify-between items-start">
                                    <p
                                      className={`text-[12px] font-bold ${
                                        idx === 0
                                          ? "text-primary"
                                          : "text-gray-700"
                                      }`}
                                    >
                                      {label}
                                    </p>

                                    <span className="text-[9px] text-gray-400 ml-2">
                                      {step.time &&
                                        new Date(step.time).toLocaleTimeString(
                                          "en-US",
                                          {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                          },
                                        )}
                                    </span>
                                  </div>

                                  <p className="text-[10px] text-gray-400 mt-1">
                                    {step.time &&
                                      new Date(step.time).toLocaleDateString(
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
                            );
                          })}

                          {/* 👇 Toggle Button */}
                          {reversedTimeline.length > 2 && (
                            <div className="text-center">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setShowFullTimeline(!showFullTimeline)
                                }
                              >
                                {showFullTimeline
                                  ? "Show Less"
                                  : "View Full Timeline"}
                              </Button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-center p-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Eye className="w-5 h-5 text-gray-400" />
                          </div>
                          <p className="text-[11px] text-gray-500 leading-relaxed italic max-w-[200px] mx-auto">
                            {isAwaitingAdminApproval
                              ? "This order is waiting for Bazarica approval before you can confirm it."
                              : "Tracking details will appear here once your order is picked up by our delivery partner."}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ✅ ADMIN MESSAGE */}
                  {order.adminMessage?.text && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mt-3">
                      <p className="text-[11px] font-semibold text-yellow-700">
                        ⚠️ Admin Alert
                      </p>

                      <p className="text-[12px] text-gray-700 mt-1">
                        {order.adminMessage.text}
                      </p>

                      <p className="text-[10px] text-gray-400 mt-1">
                        {new Date(
                          order.adminMessage.createdAt,
                        ).toLocaleString()}
                      </p>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </div>
        );
      })}
    </div>
  );
}
