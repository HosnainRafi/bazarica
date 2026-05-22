"use client";

import { Boxes, ShoppingCart, Tag, TicketPercent } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaBangladeshiTakaSign } from "react-icons/fa6";
import Swal from "sweetalert2";
import { useAddMyCartsMutation } from "../../../redux/slices/cartApi/cartApi";

export default function ComboOfferClient({ initialCombos }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [addMyCart] = useAddMyCartsMutation();

  const handleAddComboToCart = async (combo) => {
    if (!session?.user?.email) {
      router.push("/login");
      return;
    }

    const version = combo.currentVersion;

    if (!version) {
      Swal.fire(
        "Unavailable",
        "This combo is not available right now.",
        "warning",
      );
      return;
    }

    try {
      await addMyCart({
        userEmail: session.user.email,
        cartType: "combo",
        comboId: combo._id,
        comboName: version.comboName,
        comboPrice: version.comboPrice,
        comboOriginalTotal: version.totalOriginalPrice,
        comboSavings: version.savings,
        comboItems: version.items,
        quantity: 1,
        vendorId: combo.vendorId,
        vendorEmail: combo.vendorEmail,
        vendorName: combo.vendorName,
        imageUrl: version.items?.[0]?.imageUrl,
      }).unwrap();

      Swal.fire("Added", "Combo offer added to your cart.", "success");
    } catch (error) {
      Swal.fire(
        "Error",
        error?.data?.error ||
          error?.data?.message ||
          "Failed to add combo to cart",
        "error",
      );
    }
  };

  if (!initialCombos?.length) {
    return null;
  }

  return (
    <section className="w-full px-2 md:px-4 mt-4 rounded-md">
      <div className="rounded-[28px] border border-emerald-200 bg-[linear-gradient(135deg,#ecfdf5_0%,#d1fae5_52%,#fef3c7_100%)] p-4 md:p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-700">
              Buy Together
            </p>
            <h2 className="mt-1 text-2xl font-black text-slate-900 md:text-3xl">
              Combo Offers
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Hand-picked vendor bundles with a lower total price than buying
              each item separately.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
            <Boxes className="h-4 w-4" />
            {initialCombos.length} live combos
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {initialCombos.map((combo) => {
            const version = combo.currentVersion;

            if (!version) {
              return null;
            }

            return (
              <div
                key={combo._id}
                className="rounded-[24px] border border-white/70 bg-white/90 p-4 shadow-sm backdrop-blur"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
                      {combo.vendorName}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {version.comboName}
                    </h3>
                  </div>

                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                    Save ৳{version.savings}
                  </span>
                </div>

                <div className="mt-4 flex items-end gap-3">
                  <div className="flex items-center text-2xl font-black text-emerald-700">
                    {version.comboPrice}
                    <FaBangladeshiTakaSign className="ml-1 h-4 w-4" />
                  </div>
                  <div className="flex items-center text-sm text-slate-400 line-through">
                    {version.totalOriginalPrice}
                    <FaBangladeshiTakaSign className="ml-1 h-3 w-3" />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {version.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productId}`}
                          className="block truncate text-sm font-semibold text-slate-800 hover:text-primary"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {item.category || "Product"}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-sm font-semibold text-slate-600">
                        {item.effectivePrice}
                        <FaBangladeshiTakaSign className="h-3 w-3" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleAddComboToCart(combo)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add Combo
                  </button>

                  <Link
                    href="/user-dashboard/my-cart"
                    className="inline-flex items-center justify-center rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Tag className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <TicketPercent className="h-3.5 w-3.5" />
                  Price applies when purchased as one combo.
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
