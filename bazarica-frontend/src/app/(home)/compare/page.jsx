"use client";

import { useProductCompare } from "@/Components/Common/ProductCompareContext";
import { Check, Scale, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { FaBangladeshiTakaSign } from "react-icons/fa6";

const rows = [
  {
    label: "Price",
    render: (item) => (
      <div className="flex items-center gap-1 font-semibold text-primary">
        <span>{item.price || 0}</span>
        <FaBangladeshiTakaSign className="h-3.5 w-3.5" />
      </div>
    ),
  },
  {
    label: "Original Price",
    render: (item) =>
      item.originalPrice > item.price ? (
        <div className="flex items-center gap-1 text-slate-500 line-through">
          <span>{item.originalPrice}</span>
          <FaBangladeshiTakaSign className="h-3.5 w-3.5" />
        </div>
      ) : (
        "-"
      ),
  },
  {
    label: "Rating",
    render: (item) => `${item.rating.toFixed(1)} / 5`,
  },
  {
    label: "Category",
    render: (item) => item.category,
  },
  {
    label: "Brand",
    render: (item) => item.brand,
  },
  {
    label: "Store",
    render: (item) => item.vendorName,
  },
  {
    label: "Stock",
    render: (item) =>
      typeof item.stock === "number" ? `${item.stock} available` : "-",
  },
  {
    label: "Delivery",
    render: (item) =>
      item.freeDelivery ? "Free delivery" : "Standard delivery",
  },
  {
    label: "Description",
    render: (item) => item.description || "No description available.",
  },
];

export default function ComparePage() {
  const { items, clearItems, removeItem, hydrated } = useProductCompare();

  if (!hydrated) {
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-4xl items-center px-4 py-12">
        <div
          className="w-full border border-slate-200 bg-white p-8 text-center shadow-sm md:p-12"
          style={{ borderRadius: 32 }}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-900 text-white">
            <Scale className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            Compare products
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 md:text-base">
            Add up to four products from listing cards or a product page to
            compare price, rating, store, stock, and delivery details side by
            side.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <ShoppingBag className="h-4 w-4" /> Start shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 md:py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
            Customer tools
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
            Compare selected products
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-500 md:text-base">
            Review the differences before checkout. Remove items at any time or
            clear the full comparison list.
          </p>
        </div>

        <button
          type="button"
          onClick={clearItems}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" /> Clear all
        </button>
      </div>

      <div
        className="mt-6 overflow-x-auto border border-slate-200 bg-white shadow-sm"
        style={{ borderRadius: 32 }}
      >
        <div
          className="grid min-w-[820px]"
          style={{
            gridTemplateColumns: `minmax(180px, 220px) repeat(${items.length}, minmax(220px, 1fr))`,
          }}
        >
          <div className="border-b border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-500">
            Product
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="border-b border-l border-slate-200 p-4"
            >
              <div className="relative h-40 w-full overflow-hidden rounded-3xl bg-slate-50">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    {item.vendorName}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {item.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="rounded-full border border-slate-200 p-2 text-slate-400 transition hover:border-red-200 hover:text-red-500"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  <ShoppingBag className="h-4 w-4" /> View product
                </Link>
              </div>
            </div>
          ))}

          {rows.map((row) => (
            <Fragment key={row.label}>
              <div className="border-b border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700">
                {row.label}
              </div>
              {items.map((item) => (
                <div
                  key={`${row.label}-${item.id}`}
                  className="border-b border-l border-slate-200 p-4 text-sm text-slate-600"
                >
                  {row.render(item)}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Check className="h-4 w-4 text-emerald-500" />
        Compare stays saved in this browser until you clear it.
      </div>
    </div>
  );
}
