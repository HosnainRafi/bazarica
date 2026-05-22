"use client";
import { useRef, useState } from "react";

import { Loader2, Printer, User } from "lucide-react";
import { useGetAllVendorsWalletSummaryQuery } from "../../../../redux/slices/adminApi/adminApi";

const AdminFinancePage = () => {
  const { data, isLoading, isError } = useGetAllVendorsWalletSummaryQuery();
  const [selectedVendor, setSelectedVendor] = useState(null);
  const invoiceRef = useRef();

  if (isLoading)
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={40} />
      </div>
    );
  if (isError)
    return (
      <div className="p-10 text-red-500 text-center font-bold">
        Failed to load financial data!
      </div>
    );

  const { platformTotal, vendorWiseSummary } = data;

  const handlePrint = (vendor) => {
    setSelectedVendor(vendor);
    // ডাটা সেট হওয়ার জন্য এক মুহূর্ত সময় দিন, তারপর প্রিন্ট করুন
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* ১. স্ট্যাট কার্ডস (আগের মতো) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 print:hidden">
        <StatCard
          title="Total Sales"
          amount={platformTotal.totalGross}
          color="bg-blue-600"
        />
        <StatCard
          title="Total Paid"
          amount={platformTotal.totalPaid}
          color="bg-purple-600"
        />
        <StatCard
          title="Pending"
          amount={platformTotal.totalPending}
          color="bg-orange-600"
        />
        <StatCard
          title="Free Delivery Cost"
          amount={platformTotal.totalFreeDeliverySubsidy}
          color="bg-emerald-600"
        />
        <StatCard
          title="Net Profit (14%)"
          amount={platformTotal.totalCommission}
          color="bg-green-600"
        />
      </div>

      {/* ২. ভেন্ডর সামারি টেবিল */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden print:hidden">
        <div className="p-5 border-b flex justify-between items-center">
          <h2 className="font-bold text-gray-700">
            Financial Breakdown per Vendor
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 text-gray-500 text-[11px] uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4">Vendor Info</th>
                <th className="p-4">Method</th>
                <th className="p-4 text-right">Net Sales (86%)</th>
                <th className="p-4 text-right">Paid</th>
                <th className="p-4 text-right">Balance</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {vendorWiseSummary.map((vendor) => (
                <tr
                  key={vendor.vendorId}
                  className="hover:bg-gray-50/50 transition"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                        <User size={16} />
                      </div>
                      <p className="text-sm font-bold text-gray-800">
                        {vendor.vendorName}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-xs uppercase text-gray-600">
                    {vendor.payoutMethod.type}
                  </td>
                  <td className="p-4 text-right text-sm">
                    ৳
                    {vendor.stats.totalGrossSales -
                      vendor.stats.totalCommission}
                  </td>
                  <td className="p-4 text-right text-sm text-green-600 font-medium">
                    ৳{vendor.stats.alreadyPaid}
                  </td>
                  <td className="p-4 text-right text-sm font-bold">
                    ৳{vendor.stats.availableToWithdraw}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => handlePrint(vendor)}
                      className="p-2 text-gray-500 hover:text-primary hover:bg-primary/5 rounded-lg transition"
                      title="Print Invoice"
                    >
                      <Printer size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ৩. হিডেন ইনভয়েস যেটা শুধু প্রিন্ট করার সময় দেখা যাবে */}
      {selectedVendor && (
        <div className="hidden print:block absolute inset-0 bg-white">
          <div className="p-10 border border-gray-200">
            <div className="flex justify-between items-center border-b pb-6">
              <div>
                <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">
                  Bazarica Finance
                </h1>
                <p className="text-sm text-gray-500">Official Payout Voucher</p>
              </div>
              <div className="text-right">
                <p className="font-bold">
                  Date: {new Date().toLocaleDateString()}
                </p>
                <p className="text-sm">
                  ID: #{Math.floor(Math.random() * 100000)}
                </p>
              </div>
            </div>

            <div className="my-8 flex justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase">
                  Vendor
                </p>
                <p className="text-xl font-bold">{selectedVendor.vendorName}</p>
                <p className="text-sm">
                  Account: {selectedVendor.payoutMethod.number}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-gray-400 uppercase">
                  Payout Status
                </p>
                <p className="text-lg font-bold text-green-600 tracking-widest uppercase">
                  Approved
                </p>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 border">Description</th>
                  <th className="p-3 border text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3 border text-sm">
                    Total Gross Sales Generated
                  </td>
                  <td className="p-3 border text-right">
                    ৳{selectedVendor.stats.totalGrossSales}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 border text-sm italic text-gray-500">
                    Platform Service Charge (14%)
                  </td>
                  <td className="p-3 border text-right text-red-500">
                    - ৳{selectedVendor.stats.totalCommission}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 border text-sm italic text-gray-500">
                    Free Delivery Subsidy
                  </td>
                  <td className="p-3 border text-right text-emerald-600">
                    - ৳{selectedVendor.stats.totalFreeDeliverySubsidy || 0}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 border text-sm">
                    Previous Payouts Disbursed
                  </td>
                  <td className="p-3 border text-right">
                    ৳{selectedVendor.stats.alreadyPaid}
                  </td>
                </tr>
                <tr className="bg-gray-50 font-bold text-xl">
                  <td className="p-3 border">Payable Net Amount</td>
                  <td className="p-3 border text-right">
                    ৳{selectedVendor.stats.availableToWithdraw}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-20 border-t pt-4 text-center">
              <p className="text-[10px] text-gray-400 font-mono">
                This is an automated financial report from Bazarica ERP. All
                calculations are final.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, amount, color }) => (
  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className={`w-2 h-10 rounded-full ${color}`} />
    <div>
      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">
        {title}
      </p>
      <p className="text-xl font-extrabold text-gray-800">
        ৳{amount?.toLocaleString()}
      </p>
    </div>
  </div>
);

export default AdminFinancePage;
