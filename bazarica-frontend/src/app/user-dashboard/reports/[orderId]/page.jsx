"use client";

import { Check, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useGetMyOrderQuery } from "../../../../../redux/slices/orderApi/orderApi";
import { useAddReportMutation } from "../../../../../redux/slices/reportApi/reportApi";

export default function ReportsPage() {
  const params = useParams();
  const orderId = params?.orderId;

  const { data: session } = useSession();

  const [reportText, setReportText] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [requestType, setRequestType] = useState("return");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [images, setImages] = useState([]);
  const [addReport] = useAddReportMutation();

  const searchParams = useSearchParams();
  const preSelectedProductId = searchParams.get("productId");

  const { data, isLoading, isError } = useGetMyOrderQuery(
    session?.user?.email,
    { skip: !session?.user?.email },
  );

  const orders = data?.orders || [];
  const order = orders.find((o) => String(o._id) === String(orderId));

  useEffect(() => {
    if (preSelectedProductId) {
      setSelectedProductId(preSelectedProductId);
    }
  }, [preSelectedProductId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!reportText.trim()) return;
    if (!selectedProductId) return;
    if (images.length === 0) {
      setErrorMsg("Please upload at least one image");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("orderId", order._id);
      formData.append("productId", selectedProductId);
      formData.append("userEmail", session?.user?.email);
      formData.append("requestType", requestType);
      formData.append("message", reportText);

      if (images.length > 0) {
        formData.append("image", images[0]);
      }

      const response = await addReport(formData);

      if (response.error) {
        setErrorMsg(
          response.error?.data?.message || "Failed to submit request",
        );
        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Request submitted",
        text: "Your return or exchange request has been sent to the vendor.",
        confirmButtonColor: "#ef4444",
      });

      setSuccessMsg("Request submitted successfully.");
      setReportText("");
      setSelectedProductId(null);
      setRequestType("return");
      setImages([]);
    } catch (err) {
      setErrorMsg("Failed to submit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!session?.user?.email) {
    return <p className="p-6 text-center">Login required</p>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-red-500" />
      </div>
    );
  }

  if (isError || !order) {
    return <p className="p-6 text-center text-red-500">Order not found</p>;
  }

  return (
    <div className="min-h-screen  md:px-4 px-2 md:pt-8 md:pb-8 pt-5 pb-15 ">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Return / Exchange Request
          </h1>
          <p className="text-sm text-gray-500 mt-1">Order ID: {order._id}</p>
        </div>

        {/* PRODUCTS */}
        <div className="md:space-y-4 space-y-3">
          {order.items.map((item) => {
            const product =
              typeof item.productId === "object" ? item.productId : item;

            const productId =
              item?.productId?._id || item?.productId || item?._id;

            const isSelected = selectedProductId === productId;

            return (
              <div
                key={productId}
                onClick={() =>
                  setSelectedProductId((prev) =>
                    prev === productId ? null : productId,
                  )
                }
                className={`flex items-center gap-4 p-4 rounded-2xl border transition cursor-pointer shadow-sm hover:shadow-md
                ${
                  isSelected
                    ? "border-red-500 bg-red-50"
                    : "bg-white border-gray-200"
                }`}
              >
                {/* IMAGE */}
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={product.imageUrl}
                    alt={product.name || "Order product"}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* INFO */}
                <div className="flex-1">
                  <h2 className="font-semibold text-gray-900 text-base md:text-lg">
                    {product.name}
                  </h2>

                  <div className="text-xs md:text-sm text-gray-600 space-y-1 mt-1">
                    <p>Brand: {product.brand || "N/A"}</p>
                    <p>Category: {product.category || "N/A"}</p>
                    <p>
                      Price:{" "}
                      <span className="font-extrabold text-[12px]">৳ </span>
                      {item.price}
                    </p>
                    <p>Qty: {item.quantity}</p>
                    <p>
                      Total:{" "}
                      <span className="font-extrabold text-[12px]">৳ </span>
                      {item.price * item.quantity}
                    </p>
                  </div>
                </div>

                {/* CHECK */}
                <div className="w-6 h-6 flex items-center justify-center border rounded-md">
                  {isSelected && <Check className="w-4 h-4 text-red-500" />}
                </div>
              </div>
            );
          })}
        </div>

        {/* FORM */}
        <div className="md:mt-10  mt-6 bg-white rounded-2xl shadow p-5 md:p-6">
          <h2 className="text-lg font-semibold mb-2">Submit your request</h2>

          <p className="text-sm text-gray-500 mb-4">
            Choose return or exchange, then describe the issue clearly.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => setRequestType("return")}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${
                  requestType === "return"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-gray-200 bg-white text-gray-700"
                }`}
              >
                Return
                <span className="mt-1 block text-xs font-normal text-gray-500">
                  Send the item back and request a return outcome.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRequestType("exchange")}
                className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${
                  requestType === "exchange"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-gray-200 bg-white text-gray-700"
                }`}
              >
                Exchange
                <span className="mt-1 block text-xs font-normal text-gray-500">
                  Ask for a replacement or exchange request.
                </span>
              </button>
            </div>

            <textarea
              className="w-full min-h-[140px] border rounded-xl p-3 text-sm focus:ring-2 focus:ring-red-400 outline-none"
              placeholder="Describe why you need this return or exchange..."
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
            />

            <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer">
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                id="report-upload"
                onChange={(e) => setImages(Array.from(e.target.files))}
              />

              <label htmlFor="report-upload" className="cursor-pointer">
                <div className="flex flex-col items-center gap-2">
                  {/* Icon */}
                  <div className="w-10 h-10 flex items-center justify-center rounded-full bg-red-100 text-red-500">
                    📷
                  </div>

                  <p className="text-sm font-medium text-gray-700">
                    Click to upload images
                  </p>

                  <p className="text-xs text-gray-400">
                    PNG, JPG, WEBP (multiple supported)
                  </p>
                </div>
              </label>

              {/* Selected files preview */}
              {images.length > 0 && (
                <div className="mt-3 text-xs text-gray-600">
                  {images.length} file(s) selected
                </div>
              )}
            </div>

            {successMsg && (
              <p className="text-green-600 text-sm">{successMsg}</p>
            )}

            {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full md:w-auto px-6 py-2 rounded-full bg-red-500 text-white font-medium hover:bg-red-600 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin mx-auto" />
              ) : (
                "Submit Request"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
