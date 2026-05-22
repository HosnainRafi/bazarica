"use client";
import {
  AlertCircle,
  BanknoteArrowUp,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  Info,
  Loader2,
  Lock,
  PlusCircle,
  Smartphone,
  Wallet,
} from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetMyWithdrawRequestsQuery,
  useGetVendorMyPaymentMethodQuery,
  useGetVendorWalletQuery,
  useSendWithdrawRequestMutation,
} from "../../../../../../redux/slices/vendor-wallet/wallet";

export default function PayoutsPage() {
  const { data: session } = useSession();
  const vendorId = session?.user?.id;
  const [withdrawAmount, setWithdrawAmount] = useState("");

  // ১. ওয়ালেট ডাটা ফেচ করা
  const {
    data: walletData,
    isLoading: isWalletLoading,
    isError,
  } = useGetVendorWalletQuery(vendorId, { skip: !vendorId });
  console.log("Wallet Data:", walletData);
  // Get withdraw requests
  const { data: withdrawRequests, isLoading: isRequestsLoading } =
    useGetMyWithdrawRequestsQuery(vendorId, { skip: !vendorId });

  // Get Payment Method
  const { data: paymentMethodData, isLoading: isPaymentLoading } =
    useGetVendorMyPaymentMethodQuery(vendorId, {
      skip: !vendorId,
      refetchOnMountOrArgChange: true,
    });

  const activeMethod = paymentMethodData?.data; // Data is directly the object now

  console.log("Withdraw Requests:", withdrawRequests);
  // ২. উইথড্র মিউটেশন (RTK Query)
  const [sendWithdrawRequest, { isLoading: isSubmitting }] =
    useSendWithdrawRequestMutation();

  if (isWalletLoading)
    return (
      <div className="p-10 text-center flex justify-center">
        <Loader2 className="animate-spin text-primary" />
      </div>
    );
  if (isError || !walletData)
    return (
      <div className="p-10 text-center text-red-500 font-bold">
        Error loading wallet.
      </div>
    );

  const { wallet } = walletData;
  console.log("Vendor Wallet Data:", wallet); // ডিবাগিংয়ের জন্য

  // ৩. উইথড্র হ্যান্ডলার
  const handleWithdrawSubmit = async () => {
    const amountNum = Number(withdrawAmount);

    // বেসিক ভ্যালিডেশন
    if (amountNum < 500) return toast.error("Minimum withdrawal is ৳500");
    if (amountNum > wallet.withdrawableBalance)
      return toast.error("Insufficient balance!");

    // ব্যাকএন্ডে পাঠানোর জন্য ডাটা অবজেক্ট (আপনার API অনুযায়ী)
    const withdrawData = {
      amount: amountNum,
      chargeAmount: wallet.withdrawalCharge || 0, // আপনার এপিআই থেকে আসা ডাটা
      payableAmount: amountNum - (wallet.withdrawalCharge || 0),
    };

    try {
      // API call
      const res = await sendWithdrawRequest({
        id: vendorId,
        withdrawData,
      }).unwrap();

      if (res.success) {
        toast.success(res.message || "Request sent successfully!");
        setWithdrawAmount(""); // ইনপুট ক্লিয়ার
      }
    } catch (err) {
      toast.error(err?.data?.message || "Something went wrong!");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* হেডার */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
          Payouts & Earnings
        </h1>
        <p className="text-sm text-gray-500 font-medium">
          Platform Fee: 14% (Deducted from each sale)
        </p>
      </div>

      {wallet?.canUseFreeDelivery === false && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          <p className="font-bold">
            Free delivery has been turned off automatically.
          </p>
          <p className="mt-1">
            Your withdrawable balance is below ৳1000, so free delivery stays
            inactive until the balance recovers.
          </p>
        </div>
      )}

      {/* স্ট্যাটাস কার্ডস */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Gross"
          value={wallet.totalGrossSales}
          icon={<Wallet size={18} />}
          color="border-gray-200"
        />
        <StatsCard
          title={
            <div>
              14% Charge
              <p className="text-[8px] lowercase font-normal text-gray-700 leading-none">
                (12% comm + 2% gateway)
              </p>
            </div>
          }
          value={wallet.totalPlatformCharge}
          icon={<AlertCircle size={18} />}
          color="border-red-100"
          textColor="text-red-600"
          isNegative
        />

        <StatsCard
          title="Total Withdrawn"
          value={wallet.alreadyWithdrawn}
          icon={<BanknoteArrowUp size={18} />}
          color="border-red-100"
          textColor="text-red-600"
        />
        <StatsCard
          title="Pending"
          value={wallet.pendingWithdrawRequest}
          icon={<Clock size={18} />}
          color="border-orange-100"
        />
        <StatsCard
          title="Free Delivery Cost"
          value={wallet.totalFreeDeliverySubsidy}
          icon={<Info size={18} />}
          color="border-emerald-100"
          textColor="text-emerald-700"
          isNegative
        />
        <StatsCard
          title="Withdrawable"
          value={wallet.withdrawableBalance}
          icon={<CheckCircle size={18} />}
          color="border-green-200"
          textColor="text-green-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
        {/* উইথড্র রিকোয়েস্ট ফরম */}
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold mb-4 text-gray-700 uppercase text-[10px] tracking-widest">
              Request Cashout
            </h3>
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount (Min. 500)"
                  className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-red-50 pr-10 font-bold"
                />
                <span className="absolute right-4 top-4 text-gray-400 font-bold">
                  ৳
                </span>
              </div>

              {/* লাইভ ক্যালকুলেশন প্রিভিউ */}
              {Number(withdrawAmount) >= 500 && (
                <div className="p-4 bg-gray-50 rounded-xl border border-dashed space-y-2">
                  <div className="flex justify-between text-xs font-bold text-gray-400">
                    <span>Service Charge</span>
                    <span>৳ {wallet.withdrawalCharge || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-gray-800 pt-2 border-t">
                    <span>Final Payout</span>
                    <span className="text-primary">
                      ৳{" "}
                      {Number(withdrawAmount) - (wallet.withdrawalCharge || 0)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            disabled={isSubmitting || !withdrawAmount}
            onClick={handleWithdrawSubmit}
            className="w-full mt-6 bg-primary text-white py-4 rounded-2xl font-bold hover:bg-red-600 transition shadow-lg shadow-red-100 flex items-center justify-center gap-2 disabled:bg-gray-200"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Withdraw Funds"
            )}
          </button>
        </div>

        {/* পেমেন্ট মেথড ম্যানেজমেন্ট */}
        <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-center text-center h-full">
          <h3 className="font-bold mb-6 text-gray-700 uppercase text-[10px] tracking-widest text-left">
            Payout Method
          </h3>
          <div className="flex-grow flex flex-col justify-center">
            {isPaymentLoading ? (
              <div className="flex flex-col items-center gap-2 py-8">
                <Loader2 className="animate-spin text-gray-300" size={30} />
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">
                  Checking status...
                </p>
              </div>
            ) : activeMethod?.isLocked ? (
              <div className="text-left w-full">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-100 mb-4 transition-all hover:shadow-md">
                  <div className="p-3 bg-white rounded-full text-green-600 shadow-sm shrink-0">
                    {activeMethod.methodType === "bank" ? (
                      <Building2 size={24} />
                    ) : (
                      <Smartphone size={24} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-800 capitalize text-sm sm:text-base truncate">
                      {activeMethod.methodType} Account
                    </p>
                    <p className="text-[10px] sm:text-xs text-green-600 font-bold flex items-center gap-1 mt-0.5">
                      <Lock size={12} /> VERIFIED & LOCKED
                    </p>
                  </div>
                </div>

                <div className="text-sm space-y-3 p-4 sm:p-5 bg-gray-50 rounded-xl border border-gray-200 shadow-inner">
                  {activeMethod.methodType === "bank" ? (
                    <>
                      <DetailRow
                        label="Bank Name"
                        value={activeMethod.details?.bankName}
                      />
                      <DetailRow
                        label="Branch"
                        value={activeMethod.details?.branchName}
                      />
                      <DetailRow
                        label="Account Name"
                        value={activeMethod.details?.accountName}
                      />
                      <DetailRow
                        label="Account No"
                        value={activeMethod.details?.accountNumber}
                        isMono
                      />
                      <DetailRow
                        label="Routing No"
                        value={activeMethod.details?.routingNumber}
                        isMono
                      />
                    </>
                  ) : activeMethod.methodType === "bkash" ? (
                    <>
                      <DetailRow
                        label="bKash Number"
                        value={activeMethod.details?.bkashNumber}
                        isMono
                      />
                      <DetailRow
                        label="Store Name"
                        value={activeMethod.details?.name}
                      />
                      <DetailRow
                        label="Store ID"
                        value={activeMethod.details?.storeId}
                        isMono
                      />
                      <DetailRow
                        label="Email"
                        value={activeMethod.details?.email}
                      />
                    </>
                  ) : (
                    <>
                      <DetailRow
                        label="Method"
                        value={activeMethod.methodType}
                      />
                      <DetailRow
                        label="Account Name"
                        value={activeMethod.details?.name}
                      />
                      <DetailRow
                        label="Contact"
                        value={
                          activeMethod.details?.bkashNumber ||
                          activeMethod.details?.phoneNumber
                        }
                        isMono
                      />
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/30 hover:bg-gray-50 transition-colors">
                <Link
                  href="/sellerDashboard/vendor/mange-payment-method"
                  className="inline-flex flex-col items-center gap-3 text-primary font-bold hover:scale-105 transition-transform p-4"
                >
                  <div className="p-4 bg-white rounded-full shadow-sm border border-gray-50">
                    <PlusCircle size={30} />
                  </div>
                  <span className="text-sm">Manage bKash / Bank Account</span>
                </Link>
                <p className="text-[10px] text-gray-400 mt-2 uppercase font-bold tracking-widest">
                  Update where you receive money
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Withdrawal History */}
      <div className="bg-white p-6 rounded-2xl border shadow-sm">
        <h3 className="font-bold mb-6 text-gray-700 uppercase text-[10px] tracking-widest">
          Withdrawal History
        </h3>

        {isRequestsLoading ? (
          <div className="text-center py-10">
            <Loader2 className="animate-spin text-primary mx-auto" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {withdrawRequests?.data?.length > 0 ? (
                    withdrawRequests.data.map((request) => (
                      <tr key={request._id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-medium">
                          {new Date(request.requestDate).toLocaleDateString()}
                          <div className="text-[10px] text-gray-400">
                            {new Date(request.requestDate).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-bold text-gray-800">
                          ৳ {request.requestAmount}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={request.status} />
                        </td>
                        <td className="px-4 py-3 uppercase text-xs font-bold">
                          {request.methodType}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {request.paymentDetails ? (
                            <div className="space-y-1">
                              {request.paymentDetails.bkashNumber && (
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-400">Bkash:</span>
                                  <span className="font-medium">
                                    {request.paymentDetails.bkashNumber}
                                  </span>
                                </div>
                              )}
                              {request.paymentDetails.bankAccountNumber && (
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-400">
                                    Bank Ref:
                                  </span>
                                  <span className="font-medium">
                                    {request.paymentDetails.bankAccountNumber}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td
                          className="px-4 py-3 text-xs text-red-500 italic max-w-xs truncate"
                          title={request.rejectionReason}
                        >
                          {request.rejectionReason || "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center py-8 text-gray-400 italic"
                      >
                        No withdrawal requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {withdrawRequests?.data?.length > 0 ? (
                withdrawRequests.data.map((request) => (
                  <div
                    key={request._id}
                    className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex flex-col gap-3"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-gray-800 text-lg">
                          ৳ {request.requestAmount}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                          <Calendar size={12} />
                          {new Date(request.requestDate).toLocaleDateString()}
                          <span>•</span>
                          {new Date(request.requestDate).toLocaleTimeString(
                            [],
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </div>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>

                    <div className="pt-3 border-t border-gray-200 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-1">
                          Method
                        </p>
                        <div className="flex items-center gap-1 font-bold text-gray-700 uppercase">
                          <CreditCard size={12} /> {request.methodType}
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-400 font-bold uppercase tracking-wider mb-1">
                          Details
                        </p>
                        {request.paymentDetails?.bkashNumber && (
                          <p className="font-medium">
                            {request.paymentDetails.bkashNumber}
                          </p>
                        )}
                        {request.paymentDetails?.bankAccountNumber && (
                          <p className="font-medium">
                            {request.paymentDetails.bankAccountNumber}
                          </p>
                        )}
                        {!request.paymentDetails && <p>-</p>}
                      </div>
                    </div>

                    {request.rejectionReason && (
                      <div className="pt-2 border-t border-gray-200 text-xs text-red-500 italic flex items-start gap-1">
                        <Info size={12} className="shrink-0 mt-0.5" />
                        {request.rejectionReason}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400 italic">
                  No withdrawal requests found.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatsCard({
  title,
  value,
  icon,
  color,
  textColor = "text-gray-800",
  isNegative = false,
}) {
  return (
    <div
      className={`bg-white p-5 rounded-2xl border-b-4 ${color} shadow-sm transition-all hover:scale-[1.01]`}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          {title}
        </span>
        <span className="text-gray-200">{icon}</span>
      </div>
      <p className={`text-2xl font-black ${textColor}`}>
        {isNegative ? "- " : ""}৳ {value?.toLocaleString() || 0}
      </p>
    </div>
  );
}

function DetailRow({ label, value, isMono = false }) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 border-b border-gray-100 last:border-0 pb-2 last:pb-0">
      <span className="text-gray-400 font-bold text-xs uppercase tracking-wide">
        {label}
      </span>
      <span
        className={`font-bold text-gray-800 text-sm break-all sm:text-right ${isMono ? "font-mono" : ""}`}
      >
        {value || "-"}
      </span>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
        status === "approved"
          ? "bg-green-100 text-green-600"
          : status === "rejected"
            ? "bg-red-100 text-red-600"
            : "bg-orange-100 text-orange-600"
      }`}
    >
      {status}
    </span>
  );
}
