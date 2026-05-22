"use client";

import { Scale, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useProductCompare } from "./ProductCompareContext";

export default function ProductCompareBar() {
  const { items, clearItems, removeItem, hydrated } = useProductCompare();

  if (!hydrated || items.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-20 left-3 right-3 md:bottom-5 md:left-auto md:right-5 md:max-w-xl"
      style={{ zIndex: 60 }}
    >
      <div className="rounded-3xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Product compare
              </p>
              <p className="text-xs text-slate-500">
                {items.length} of 4 selected
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearItems}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-2 py-2"
            >
              <div className="relative h-10 w-10 overflow-hidden rounded-xl bg-white">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="max-w-[120px] truncate text-xs font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="text-[11px] text-slate-500">{item.vendorName}</p>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-full p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
                aria-label={`Remove ${item.name} from compare`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-end">
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Scale className="h-4 w-4" /> Open compare
          </Link>
        </div>
      </div>
    </div>
  );
}
