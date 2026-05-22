"use client";
import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Landmark,
  Smartphone,
  Loader2,
  CheckCircle2,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "react-hot-toast";
import {
  useAddVendorPaymentMethodMutation,
  useGetVendorPaymentMethodQuery,
} from "../../../../../../redux/slices/vendor-wallet/wallet";
import { useSession } from "next-auth/react";

export default function ManagePaymentMethod() {
  const [method, setMethod] = useState("bank");
  const router = useRouter();

  // RTK Hooks
  const { data: existingMethodData, isLoading: isFetching } =
    useGetVendorPaymentMethodQuery();
  const [addVendorPaymentMethod, { isLoading }] =
    useAddVendorPaymentMethodMutation();
  const { data: session } = useSession();

  const existingMethod = existingMethodData?.data;
  const isLocked = !!existingMethod;

  useEffect(() => {
    if (existingMethod?.methodType) {
      setMethod(existingMethod.methodType);
    }
  }, [existingMethod]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked) return;

    const formData = new FormData(e.target);
    const vendorId = session?.user?.id;

    // Data Format
    const paymentSpecifics =
      method === "bank"
        ? {
            bankName: formData.get("bankName"),
            branchName: formData.get("branchName"),
            accountName: formData.get("accountName"),
            accountType: formData.get("accountType"),
            accountNumber: formData.get("accountNumber"),
            routingNumber: formData.get("routingNumber"),
            phoneNumber: formData.get("phoneNumber"),
          }
        : {
            bkashNumber: formData.get("bkashNumber"),
          };

    const payload = {
      methodType: method,
      details: {
        ...paymentSpecifics,
        // Session Data
        storeId: session?.user?.storeId,
        email: session?.user?.email,
        name: session?.user?.name,
        role: session?.user?.role,
        image: session?.user?.image,
        areaId: session?.user?.areaId,
        id: session?.user?.id,
        ...session?.user,
      },
    };

    try {
      const res = await addVendorPaymentMethod({
        id: vendorId,
        paymentData: payload,
      }).unwrap();
      if (res.success) {
        toast.success("Payment method secured and locked!");
      }
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update payment method");
    }
  };

  if (isFetching) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-10">
      {/* Back Button */}
      <div className="max-w-3xl mx-auto mb-6">
        <Link
          href="/sellerDashboard/vendor/payouts"
          className="text-gray-500 hover:text-primary flex items-center gap-2 text-sm font-medium transition"
        >
          <ArrowLeft size={18} /> Back to Payouts
        </Link>
      </div>

      {/* Main Card */}
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        {isLocked && (
          <div className="absolute top-0 right-0 bg-red-100 text-red-600 px-4 py-2 rounded-bl-2xl font-bold text-xs flex items-center gap-2 z-10">
            <Lock size={14} /> METHOD LOCKED
          </div>
        )}

        {/* Header Section */}
        <div className="p-6 border-b border-gray-50 bg-white">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg ${isLocked ? "bg-gray-100 text-gray-400" : "bg-red-50 text-primary"}`}
            >
              <Landmark size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Payment Settings
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Configure where you want to receive your earnings.
              </p>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* Method Selection Tabs */}
          <div className="flex gap-4 mb-10">
            <button
              type="button"
              disabled={isLocked}
              onClick={() => setMethod("bank")}
              className={`flex-1 flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all 
                ${
                  method === "bank"
                    ? "border-primary bg-red-50/30 text-primary shadow-sm shadow-red-50"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                }
                ${isLocked && method !== "bank" ? "opacity-50 cursor-not-allowed hidden" : ""}
                ${isLocked && method === "bank" ? "w-full flex-none cursor-default" : ""}
              `}
            >
              <Landmark size={24} />
              <span className="font-bold text-xs uppercase tracking-widest">
                Bank Transfer
              </span>
            </button>
            <button
              type="button"
              disabled={isLocked}
              onClick={() => setMethod("bkash")}
              className={`flex-1 flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all 
                ${
                  method === "bkash"
                    ? "border-primary bg-red-50/30 text-primary shadow-sm shadow-red-50"
                    : "border-gray-100 text-gray-400 hover:border-gray-200"
                }
                ${isLocked && method !== "bkash" ? "opacity-50 cursor-not-allowed hidden" : ""}
                ${isLocked && method === "bkash" ? "w-full flex-none cursor-default" : ""}
              `}
            >
              <Smartphone size={24} />
              <span className="font-bold text-xs uppercase tracking-widest">
                bKash Personal
              </span>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <fieldset disabled={isLocked} className="group-disabled:opacity-75">
              {method === "bank" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <InputGroup
                    name="bankName"
                    label="Bank Name"
                    placeholder="Select Bank"
                    type="select"
                    options={[
                      "Dutch Bangla Bank",
                      "City Bank",
                      "Islami Bank",
                      "Brac Bank",
                    ]}
                    defaultValue={existingMethod?.details?.bankName}
                  />
                  <InputGroup
                    name="branchName"
                    label="Branch Name"
                    placeholder="e.g. Mirpur Branch"
                    defaultValue={existingMethod?.details?.branchName}
                  />
                  <InputGroup
                    name="accountName"
                    label="Account Holder Name"
                    placeholder="As per bank record"
                    defaultValue={existingMethod?.details?.accountName}
                  />
                  <InputGroup
                    name="accountType"
                    label="Account Type"
                    type="select"
                    options={["Savings Account", "Current Account"]}
                    defaultValue={existingMethod?.details?.accountType}
                  />
                  <InputGroup
                    name="accountNumber"
                    label="Account Number"
                    placeholder="Enter account number"
                    defaultValue={existingMethod?.details?.accountNumber}
                  />
                  <InputGroup
                    name="routingNumber"
                    label="Routing Number"
                    placeholder="9-digit routing number"
                    defaultValue={existingMethod?.details?.routingNumber}
                  />
                  <InputGroup
                    name="phoneNumber"
                    label="Phone Number"
                    placeholder="Enter contact number"
                    defaultValue={existingMethod?.details?.phoneNumber}
                  />
                </div>
              ) : (
                <div className="max-w-md mx-auto py-4 bg-gray-50 p-6 rounded-2xl border border-dashed border-gray-200">
                  <InputGroup
                    name="bkashNumber"
                    label="bKash Number"
                    placeholder="017XXXXXXXX"
                    defaultValue={existingMethod?.details?.bkashNumber}
                  />
                  {!isLocked && (
                    <p className="text-[10px] text-gray-400 mt-3 text-center uppercase font-bold tracking-tighter italic">
                      Payments will be sent to this personal number only
                    </p>
                  )}
                </div>
              )}
            </fieldset>

            {/* Warning Note */}
            <div
              className={`p-4 rounded-xl border flex gap-3 items-start ${isLocked ? "bg-gray-100 border-gray-200" : "bg-orange-50 border-orange-100"}`}
            >
              {isLocked ? (
                <Lock size={16} className="text-gray-500 mt-0.5" />
              ) : (
                <CheckCircle2 size={16} className="text-orange-500 mt-0.5" />
              )}
              <p
                className={`text-[11px] leading-relaxed font-medium ${isLocked ? "text-gray-600" : "text-orange-700"}`}
              >
                {isLocked ? (
                  <span>
                    <strong>Locked:</strong> This payment method is active and
                    locked. To change these details, please contact customer
                    support or the admin team for verification.
                  </span>
                ) : (
                  <span>
                    <strong>Security Note:</strong> Once updated, payment
                    methods are locked for security. You must contact support to
                    change bank details after the first submission.
                  </span>
                )}
              </p>
            </div>

            {/* Footer Buttons */}
            {!isLocked && (
              <div className="flex items-center gap-4 pt-8 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-8 py-3.5 rounded-xl border-2 border-gray-100 text-gray-400 font-bold hover:bg-gray-50 transition text-sm"
                >
                  Cancel
                </button>
                <button
                  disabled={isLoading}
                  type="submit"
                  className="flex-1 py-3.5 px-6 rounded-xl bg-primary text-white font-bold hover:shadow-lg hover:shadow-red-200 transition flex items-center justify-center gap-2 shadow-md disabled:bg-red-300"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> Saving
                      Details...
                    </>
                  ) : (
                    "Confirm & Save Method"
                  )}
                </button>
              </div>
            )}

            {isLocked && (
              <div className="flex justify-center pt-8 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="text-gray-400 font-bold text-xs uppercase hover:text-primary transition"
                >
                  Return to Payouts
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

// Reusable Input Component
function InputGroup({
  label,
  placeholder,
  name,
  type = "text",
  options = [],
  defaultValue,
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
        {label}
      </label>
      {type === "select" ? (
        <select
          required
          name={name}
          defaultValue={defaultValue}
          className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-red-50 text-sm font-medium transition appearance-none cursor-pointer disabled:bg-gray-100 disabled:text-gray-500"
        >
          <option value="">{placeholder || "Choose option"}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          required
          name={name}
          type={type}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-xl outline-none focus:border-primary focus:ring-4 focus:ring-red-50 text-sm font-medium transition placeholder:text-gray-300 disabled:bg-gray-100 disabled:text-gray-600"
        />
      )}
    </div>
  );
}
