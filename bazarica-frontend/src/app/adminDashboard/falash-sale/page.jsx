"use client";

import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  Zap,
  CheckCircle2,
  RefreshCcw,
  Trash2,
  Calendar,
  DollarSign,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useApproveFlashsaleMutation,
  useGetAdminFlashsaleProductsQuery,
  useGetFlashSaleArchiveQuery
} from "../../../../redux/slices/adminApi/adminApi";


const statusLabelMap = {
  approved: "Approved",
  flashSaleRequest: "Flash Sale Requested",
  flashSale: "Flash Sale",
  pending: "Pending",
};

export default function AdminFlashSalePage() {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [times, setTimes] = useState({});

  const [adminUpdateStatus, { isLoading: updating }] =
    useApproveFlashsaleMutation();

  const {
    data: flashsaleProductsData,
    isLoading,
    refetch,
  } = useGetAdminFlashsaleProductsQuery();
  const { data: archiveData, isLoading: archiveLoading } = useGetFlashSaleArchiveQuery();

  useEffect(() => {
    if (flashsaleProductsData) {
      setProducts(flashsaleProductsData);
    }
  }, [flashsaleProductsData]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p?.name?.toLowerCase().includes(q) ||
        p?.brand?.toLowerCase().includes(q),
    );
  }, [products, searchQuery]);
  // console.log("flshsale"adminUpdateStatus)
  const requestedProducts = useMemo(
    () => filtered.filter((p) => p.status === "flashSaleRequest"),
    [filtered],
  );
  const flashSaleProducts = useMemo(
    () => filtered.filter((p) => p.status === "flashSale"),
    [filtered],
  );

  const handleTimeChange = (productId, field, value) => {
    setTimes((prev) => ({
      ...prev,
      [productId]: { ...prev[productId], [field]: value },
    }));
  };

  const handleChangeStatus = async ({
  id,
  status,
  isRemoval = false,
  isReAdd = false,
}) => {
  const productTimes = times[id] || {};

  // 🔥 Re-add case + normal flashSale case both handle
  const startAt = productTimes.startAt || null;
  const endAt = productTimes.endAt || null;

  if (status === "flashSale" && (!startAt || !endAt)) {
    return Swal.fire(
      "Error",
      "Please select both start and end time",
      "error"
    );
  }

  const confirm = await Swal.fire({
    title: isRemoval
      ? "Remove from Flash Sale?"
      : isReAdd
      ? "Re-Add to Flash Sale?"
      : "Confirm Change?",

    text: isRemoval
      ? "This product will return to the regular shop."
      : isReAdd
      ? "This product will be added again to flash sale."
      : `Set status to ${statusLabelMap[status]}?`,

    icon: isRemoval ? "warning" : "question",
    showCancelButton: true,
    confirmButtonColor: "#ff4647",
    confirmButtonText: "Yes, Confirm",
  });

  if (!confirm.isConfirmed) return;

  try {
    // 🔥 BACKEND CALL (always send times safely)
    await adminUpdateStatus({
      id,
      status,
      startAt,
      endAt,
    }).unwrap();

    // 🔥 LOCAL STATE UPDATE
    setProducts((prev) =>
      prev.map((p) =>
        p._id === id
          ? {
              ...p,
              status,
              ...(status === "flashSale" && {
                flashSale: {
                  startAt,
                  endAt,
                },
              }),
            }
          : p
      )
    );

    Swal.fire({
      title: "Success!",
      text: isRemoval
        ? "Product removed from Flash Sale"
        : isReAdd
        ? "Flash sale re-added successfully!"
        : "Status updated successfully!",

      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  } catch (err) {
    Swal.fire(
      "Error",
      err?.data?.message || "Action failed",
      "error"
    );
  }
};

  if (isLoading)
    return (
      <div className="p-10 text-center font-medium text-gray-500">
        Processing Products...
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-10 bg-gray-50/50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">
            Flash Sale Center
          </h2>
          <div className="flex items-center gap-3 text-sm text-gray-500">
            <span className="flex items-center gap-1 font-medium text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
              <Zap className="w-3.5 h-3.5" /> {requestedProducts.length}{" "}
              Requests
            </span>
            <span className="flex items-center gap-1 font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />{" "}
              {flashSaleProducts.length} Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-4 pr-10 w-full md:w-80 rounded-2xl border-gray-200 focus:ring-red-500"
            />
          </div>
          <Button
            onClick={refetch}
            variant="outline"
            className="rounded-2xl h-10 w-10 p-0"
          >
            <RefreshCcw className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* --- Section 1: Flash Sale Requests --- */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 px-1">
          <Package className="w-5 h-5 text-red-500" /> Pending Requests
        </h3>

        {requestedProducts.length === 0 ? (
          <EmptyState message="No pending flash sale requests." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {requestedProducts.map((p) => (
              <ProductCard key={p._id} product={p}>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400 ml-1">
                      Start Time
                    </label>
                    <Input
                      type="datetime-local"
                      className="text-xs rounded-xl border-gray-100 bg-gray-50"
                      onChange={(e) =>
                        handleTimeChange(p._id, "startAt", e.target.value)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400 ml-1">
                      End Time
                    </label>
                    <Input
                      type="datetime-local"
                      className="text-xs rounded-xl border-gray-100 bg-gray-50"
                      onChange={(e) =>
                        handleTimeChange(p._id, "endAt", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    className="flex-1 rounded-xl text-gray-500 hover:bg-gray-100"
                    onClick={() =>
                      handleChangeStatus({ id: p._id, status: "approved" })
                    }
                  >
                    Decline
                  </Button>
                  <Button
                    className="flex-[2] rounded-xl bg-primary hover:bg-red-500 text-white shadow-lg shadow-red-100 gap-2"
                    onClick={() =>
                      handleChangeStatus({ id: p._id, status: "flashSale" })
                    }
                  >
                    <Zap className="w-4 h-4" /> Approve Sale
                  </Button>
                </div>
              </ProductCard>
            ))}
          </div>
        )}
      </section>

      {/* --- Section 2: Active Flash Sale --- */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 px-1">
          <Zap className="w-5 h-5 text-green-500" /> Currently Live
        </h3>

        {flashSaleProducts.length === 0 ? (
          <EmptyState message="No active flash sales." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {flashSaleProducts.map((p) => (
              <ProductCard key={p._id} product={p} isActive>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-green-600 font-semibold text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live Now
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-xl gap-2 bg-red-50 text-red-600 hover:bg-red-100 border-none shadow-none"
                    onClick={() =>
                      handleChangeStatus({
                        id: p._id,
                        status: "approved",
                        isRemoval: true,
                      })
                    }
                  >
                    <Trash2 className="w-4 h-4" /> Remove
                  </Button>
                </div>
              </ProductCard>
            ))}
          </div>
        )}
      </section>

      {/* --- Section 3: Flash Sale Archive --- */}
<section className="space-y-8">
  {/* HEADER */}
  <div className="flex items-center justify-between">
    <h3 className="text-2xl font-extrabold text-gray-900 flex items-center gap-3">
      <div className="p-2 rounded-xl bg-gray-100">
        <Calendar className="w-5 h-5 text-gray-600" />
      </div>
      Flash Sale Archive
    </h3>

    <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
      {archiveData?.length || 0} Records
    </span>
  </div>

  {/* CONTENT */}
  {archiveLoading ? (
    <EmptyState message="Loading archive..." />
  ) : !archiveData || archiveData.length === 0 ? (
    <EmptyState message="No archive history found." />
  ) : (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
      {archiveData.map((p) => (
        <div
          key={p._id}
          className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 p-5"
        >
          {/* PRODUCT INFO */}
          <div className="flex gap-4">
            <img
              src={p.imageUrl}
              alt={p.name}
              className="w-20 h-20 rounded-2xl object-cover border border-gray-100"
            />

            <div className="flex-1">
              <h4 className="font-bold text-gray-900 line-clamp-1 group-hover:text-primary transition">
                {p.name}
              </h4>
              <p className="text-xs text-gray-500 mb-2">
                {p.brand}
              </p>

              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-gray-900">
                  ৳{p.flashSalePrice || p.price}
                </span>
                {p.flashSalePrice && (
                  <span className="text-xs line-through text-gray-400">
                    ৳{p.price}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* DIVIDER */}
          <div className="my-4 border-t border-gray-100" />

          {/* STATUS + ACTION */}
          <div className="space-y-3">
            {/* STATUS BADGE */}
            <div className="flex items-center justify-between">
              <span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 capitalize font-medium">
                {p.status}
              </span>

              <span className="text-[11px] text-gray-400">
                Archived
              </span>
            </div>

            {/* TIME INPUTS */}
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="datetime-local"
                className="text-xs rounded-xl bg-gray-50 border-gray-100 focus:ring-2 focus:ring-primary"
                onChange={(e) =>
                  handleTimeChange(p.productId, "startAt", e.target.value)
                }
              />

              <Input
                type="datetime-local"
                className="text-xs rounded-xl bg-gray-50 border-gray-100 focus:ring-2 focus:ring-primary"
                onChange={(e) =>
                  handleTimeChange(p.productId, "endAt", e.target.value)
                }
              />
            </div>

            {/* ACTION BUTTON */}
            <Button
              size="sm"
              className="w-full rounded-xl bg-primary text-white font-semibold shadow-md hover:scale-[1.02] transition"
              onClick={() =>
                handleChangeStatus({
                  id: p.productId,
                  status: "flashSale",
                  isReAdd: true,
                })
              }
            >
              <Zap className="w-4 h-4 mr-1" />
              Re-Add to Flash Sale
            </Button>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
    </div>
  );
}

// Reusable Components to keep code clean
function ProductCard({ product, children, isActive = false }) {
  return (
    <div className="bg-white rounded-[2rem] p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="flex gap-4 mb-5">
        <div className="relative">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-20 h-20 rounded-2xl object-cover bg-gray-50 border border-gray-100"
          />
          {isActive && (
            <div className="absolute -top-2 -right-2 bg-red-500 p-1 rounded-full text-white shadow-lg">
              <Zap className="w-3 h-3 fill-current" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-gray-900 truncate group-hover:text-primary transition-colors">
            {product.name}
          </h4>
          <p className="text-xs text-gray-500 mb-2">
            {product.brand} • {product.model || "Standard"}
          </p>
          <div className="flex items-center gap-2">
             <span className="text-sm font-bold text-gray-900"> <span className="font-extrabold text-[13px] mr-0.5 text-black">৳</span>{product.flashSalePrice || product.price}</span>
             {product.flashSalePrice && <span className="text-[10px] line-through text-gray-400"><span className=" text-[10px] text-black">৳</span>{product.price}</span>}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="bg-white/50 border-2 border-dashed border-gray-200 rounded-[2rem] p-12 text-center text-gray-400 font-medium">
      {message}
    </div>
  );
}
