"use client";

import Link from "next/link";
import { useState } from "react";
import { FileText, Loader2, Receipt, Search } from "lucide-react";
import { useGetInvoicesQuery } from "../../../redux/slices/invoiceApi/invoiceApi";

const TYPE_OPTIONS = [
  { value: "all", label: "All invoices" },
  { value: "customer_order", label: "Order invoices" },
  { value: "vendor_payout", label: "Vendor payouts" },
  { value: "admin_settlement", label: "Admin settlements" },
  { value: "credit_note", label: "Credit notes" },
];

const formatMoney = (value) => `BDT ${Number(value || 0).toLocaleString()}`;

const formatTypeLabel = (type) =>
  type
    ?.replaceAll("_", " ")
    ?.replace(/\b\w/g, (char) => char.toUpperCase()) || "Invoice";

export default function InvoicesPage({
  title,
  description,
  basePath,
  queryParams,
  emptyMessage,
}) {
  const [typeFilter, setTypeFilter] = useState("all");

  const effectiveParams = {
    ...queryParams,
    type: typeFilter === "all" ? undefined : typeFilter,
  };

  const { data, isLoading, isError } = useGetInvoicesQuery(effectiveParams);
  const invoices = data?.invoices || [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading invoices...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white border border-red-100 rounded-2xl p-8 text-center max-w-md w-full">
          <p className="text-lg font-semibold text-red-600">Failed to load invoices</p>
          <p className="text-sm text-gray-500 mt-2">
            Please refresh the page and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 via-white to-white p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 text-primary text-sm font-semibold">
                <Receipt className="w-4 h-4" />
                Automated invoices
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mt-4">{title}</h1>
              <p className="text-sm text-gray-600 mt-2 max-w-2xl">{description}</p>
            </div>

            <div className="w-full md:w-64">
              <label className="text-xs uppercase tracking-widest text-gray-500 font-semibold block mb-2">
                Filter by type
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-red-300"
                >
                  {TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-10 text-center shadow-sm">
            <FileText className="w-10 h-10 text-gray-300 mx-auto" />
            <p className="text-lg font-semibold text-gray-800 mt-4">No invoices found</p>
            <p className="text-sm text-gray-500 mt-2">{emptyMessage}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {invoices.map((invoice) => (
              <Link
                key={invoice._id}
                href={`${basePath}/${invoice._id}`}
                className="bg-white rounded-3xl border border-gray-100 shadow-md hover:shadow-xl transition-shadow p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
                      {invoice.invoiceNumber}
                    </p>
                    <h2 className="text-xl font-bold text-gray-900 mt-2">
                      {formatTypeLabel(invoice.type)}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Issued to {invoice.issuedTo?.name || "Recipient"}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-red-50 text-primary text-xs font-semibold capitalize">
                    {invoice.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <InfoCell label="Type" value={formatTypeLabel(invoice.type)} />
                  <InfoCell
                    label="Issued"
                    value={new Date(invoice.createdAt).toLocaleDateString()}
                  />
                  <InfoCell label="Reference" value={invoice.referenceId} />
                  <InfoCell
                    label="Total"
                    value={formatMoney(invoice.totals?.totalAmount)}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCell({ label, value }) {
  return (
    <div className="rounded-2xl bg-gray-50 border border-gray-100 px-4 py-3">
      <p className="text-[11px] uppercase tracking-widest text-gray-500 font-semibold">
        {label}
      </p>
      <p className="text-sm font-semibold text-gray-900 mt-1 break-all">{value || "-"}</p>
    </div>
  );
}