"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Loader2,
  Mail,
  Receipt,
  User,
} from "lucide-react";
import { useGetInvoiceByIdQuery } from "../../../redux/slices/invoiceApi/invoiceApi";

const formatMoney = (value) => `BDT ${Number(value || 0).toLocaleString()}`;

const formatTypeLabel = (type) =>
  type
    ?.replaceAll("_", " ")
    ?.replace(/\b\w/g, (char) => char.toUpperCase()) || "Invoice";

export default function InvoiceDetailPage({ invoiceId, backHref }) {
  const { data, isLoading, isError } = useGetInvoiceByIdQuery(invoiceId, {
    skip: !invoiceId,
  });

  const invoice = data?.invoice;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading invoice...
        </div>
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl border border-red-100 p-8 max-w-md w-full text-center">
          <p className="text-lg font-semibold text-red-600">Invoice not found</p>
          <p className="text-sm text-gray-500 mt-2">
            This invoice could not be loaded or you do not have access to it.
          </p>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-primary text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to invoices
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 via-white to-white p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-5 print:max-w-none">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white font-semibold"
          >
            <Download className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-lg overflow-hidden print:shadow-none">
          <div className="bg-linear-to-r from-primary to-red-500 px-6 py-7 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                  <Receipt className="w-4 h-4" />
                  {formatTypeLabel(invoice.type)}
                </div>
                <h1 className="text-3xl font-bold mt-4">{invoice.invoiceNumber}</h1>
                <p className="text-sm text-red-50 mt-2">
                  Issued on {new Date(invoice.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-red-100 font-semibold">
                  Status
                </p>
                <p className="text-lg font-bold capitalize">{invoice.status}</p>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <PartyCard title="Issued To" party={invoice.issuedTo} />
              <PartyCard title="Issued By" party={invoice.issuedBy} />
            </div>

            <div className="rounded-3xl border border-gray-100 overflow-hidden">
              <div className="grid grid-cols-[2fr_110px_130px_130px] bg-gray-50 px-4 py-3 text-xs uppercase tracking-widest text-gray-500 font-semibold">
                <span>Item</span>
                <span className="text-right">Qty</span>
                <span className="text-right">Unit</span>
                <span className="text-right">Total</span>
              </div>
              <div className="divide-y divide-gray-100">
                {invoice.lineItems?.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className="grid grid-cols-[2fr_110px_130px_130px] px-4 py-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">{item.label}</p>
                      {item.description ? (
                        <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                      ) : null}
                    </div>
                    <span className="text-right text-gray-700">{item.quantity}</span>
                    <span className="text-right text-gray-700">{formatMoney(item.unitAmount)}</span>
                    <span className="text-right font-semibold text-gray-900">
                      {formatMoney(item.totalAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5">
              <div className="rounded-3xl border border-gray-100 p-5">
                <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
                  Reference
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <MetaCell label="Reference Type" value={invoice.referenceType} />
                  <MetaCell label="Reference ID" value={invoice.referenceId} />
                  <MetaCell label="Recipient Email" value={invoice.issuedTo?.email} />
                  <MetaCell label="Email Sent" value={invoice.emailedAt ? new Date(invoice.emailedAt).toLocaleString() : "Not sent"} />
                </div>
                {invoice.note ? (
                  <div className="mt-5 rounded-2xl bg-gray-50 border border-gray-100 p-4 text-sm text-gray-700">
                    {invoice.note}
                  </div>
                ) : null}
              </div>

              <div className="rounded-3xl border border-gray-100 p-5 bg-gray-50">
                <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
                  Totals
                </p>
                <div className="space-y-3 mt-4 text-sm">
                  <TotalRow label="Subtotal" value={formatMoney(invoice.totals?.subtotal)} />
                  <TotalRow label="Delivery" value={formatMoney(invoice.totals?.deliveryCharge)} />
                  <TotalRow label="Charges" value={formatMoney(invoice.totals?.chargeAmount)} />
                  <TotalRow label="Discount" value={formatMoney(invoice.totals?.discountAmount)} />
                  <div className="pt-3 border-t border-gray-200">
                    <TotalRow
                      label="Total"
                      value={formatMoney(invoice.totals?.totalAmount)}
                      highlight
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PartyCard({ title, party }) {
  return (
    <div className="rounded-3xl border border-gray-100 p-5">
      <p className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
        {title}
      </p>
      <div className="flex items-start gap-3 mt-4">
        <div className="w-11 h-11 rounded-full bg-red-50 text-primary flex items-center justify-center">
          <User className="w-5 h-5" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{party?.name || "Unknown"}</p>
          <p className="text-sm text-gray-500 capitalize mt-1">{party?.role || "party"}</p>
          {party?.email ? (
            <p className="text-sm text-gray-700 mt-2 inline-flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-400" />
              {party.email}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MetaCell({ label, value }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-gray-500 font-semibold">
        {label}
      </p>
      <p className="text-sm font-semibold text-gray-900 mt-1 break-all">{value || "-"}</p>
    </div>
  );
}

function TotalRow({ label, value, highlight = false }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className={`font-medium ${highlight ? "text-gray-900" : "text-gray-600"}`}>
        {label}
      </p>
      <p className={`font-bold ${highlight ? "text-primary text-lg" : "text-gray-900"}`}>
        {value}
      </p>
    </div>
  );
}