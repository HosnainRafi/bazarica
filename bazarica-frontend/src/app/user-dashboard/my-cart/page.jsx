"use client";

import axios from "axios";
import { Minus, Plus, Store, Trash2, Truck } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { RiShoppingBag3Fill } from "react-icons/ri";
import { useDispatch, useSelector } from "react-redux";
import Swal from "sweetalert2";
import {
  useGetMyCartsQuery,
  useRemoveMyCartMutation,
  useUpdateCartQuantityMutation,
} from "../../../../redux/slices/cartApi/cartApi";
import { setSelectedCartIds } from "../../../../redux/slices/checkoutSlice";

const MyCart = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const {
    data: carts = [],
    isLoading,
    refetch,
  } = useGetMyCartsQuery(session?.user?.email, {
    refetchOnMountOrArgChange: true,
  });

  const [removeCart] = useRemoveMyCartMutation();
  const [updateCartQuantity] = useUpdateCartQuantityMutation();
  const [selectedIds, setSelectedIds] = useState([]);
  const [updatingIds, setUpdatingIds] = useState([]);
  const [deliveryCharges, setDeliveryCharges] = useState({});
  const [isCalculatingcharge, setIsCalculatingCharge] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [chargeError, setChargeError] = useState(null);
  const [value, setValue] = useState(() => {
    // যদি আগে থেকে সেভ করা থাকে তবে সেটা নিবে, নাহলে খালি অবজেক্ট
    if (typeof window !== "undefined") {
      const savedLocation = localStorage.getItem("userLocation");
      return savedLocation ? JSON.parse(savedLocation) : {};
    }
    return {};
  });
  // get selected cart ids from redux persist
  const persistedSelectedIds = useSelector(
    (state) => state.checkout.selectedCartIds,
  );
  // create redux presist  dispatch
  const dispatch = useDispatch();

  //  useeffet for redux presist
  useEffect(() => {
    if (persistedSelectedIds?.length) {
      setSelectedIds(persistedSelectedIds);
    }
  }, [persistedSelectedIds]);

  const getItemVendorName = (item) =>
    item.cartType === "combo"
      ? item.combo?.vendorName || item.vendorName || "Unknown Vendor"
      : item.product?.vendorName || "Unknown Vendor";

  const getItemTitle = (item) =>
    item.cartType === "combo"
      ? item.combo?.comboName || item.comboName || "Combo Offer"
      : item.product?.name || "Product";

  const getItemImage = (item) =>
    item.cartType === "combo"
      ? item.combo?.imageUrl ||
        item.imageUrl ||
        item.combo?.items?.[0]?.imageUrl
      : item.product?.imageUrl;

  const getItemUnitPrice = (item) => {
    if (item.cartType === "combo") {
      return Number(item.combo?.comboPrice || item.comboPrice || 0);
    }

    const isFlashSale =
      item.product?.status === "flashSale" && item.product?.flashSalePrice;

    return Number(
      isFlashSale ? item.product?.flashSalePrice : item.product?.price || 0,
    );
  };

  const getItemPickupAreaId = (item) =>
    item.cartType === "combo"
      ? item.combo?.items?.[0]?.areaId
      : item.product?.area_id || item.product?.areaId;

  const getItemWeight = (item) => {
    if (item.cartType === "combo") {
      const comboWeight = (item.combo?.items || []).reduce(
        (sum, comboItem) => sum + Number(comboItem.weight || 0),
        0,
      );

      return comboWeight * Number(item.quantity || 1);
    }

    return Number(item.product?.weight || 500) * Number(item.quantity || 1);
  };

  const getComboSummary = (item) =>
    item.cartType === "combo"
      ? (item.combo?.items || []).map((comboItem) => comboItem.name).join(", ")
      : "";

  const groupedByVendor = useMemo(() => {
    // Sort carts by createdAt descending (newest first)
    const sortedCarts = [...carts].sort(
      (a, b) =>
        parseInt(b._id.substring(0, 8), 16) -
        parseInt(a._id.substring(0, 8), 16),
    );

    return sortedCarts.reduce((acc, item) => {
      const vendor = getItemVendorName(item);
      if (!acc[vendor]) acc[vendor] = [];
      acc[vendor].push(item);
      return acc;
    }, {});
  }, [carts]);

  console.log(carts);

  // Calculate delivery charge based on selected items
  const calculateDeliveryCharge = async () => {
    if (!value?.delivery_area_id || selectedIds.length === 0) {
      setDeliveryCharges({});
      setChargeError(null);
      return;
    }

    try {
      setIsCalculatingCharge(true);
      setChargeError(null);

      // Group selected items by vendor
      const selectedItems = carts.filter((item) =>
        selectedIds.includes(item._id),
      );
      const vendorGroups = {};

      selectedItems.forEach((item) => {
        const vendor = getItemVendorName(item);
        if (!vendorGroups[vendor]) {
          vendorGroups[vendor] = {
            totalWeight: 0,
            totalPrice: 0,
            pickupAreaId: null,
          };
        }
        const weight = getItemWeight(item);
        vendorGroups[vendor].totalWeight += weight;

        const price = getItemUnitPrice(item);

        vendorGroups[vendor].totalPrice += price * (item.quantity || 1);

        vendorGroups[vendor].pickupAreaId = getItemPickupAreaId(item);
      });

      // Create API requests for all vendors
      const requests = Object.entries(vendorGroups).map(([vendor, data]) => {
        // Validate pickup area before making request
        if (!data.pickupAreaId) {
          console.warn(`No pickup area for vendor ${vendor}`);
          return Promise.resolve({
            vendor,
            charge: 100,
            error: "No pickup area found",
          });
        }

        return axios
          .get("/api/redx-charge", {
            params: {
              delivery_area_id: Number(value.delivery_area_id),
              pickup_area_id: Number(data.pickupAreaId),
              cash_collection_amount: Number(data.totalPrice) || 0,
              weight: Number(data.totalWeight) || 500,
            },
          })
          .then((res) => {
            console.log(`Charge for ${vendor}:`, res.data);
            return {
              vendor,
              charge: res.data?.charge || res.data?.deliveryCharge || 100,
            };
          })
          .catch((error) => {
            console.error(
              `Error fetching charge for ${vendor}:`,
              error.response?.data || error.message,
            );
            return { vendor, charge: 100, error: error.message };
          });
      });

      // Execute all requests concurrently
      const results = await Promise.all(requests);

      // Update deliveryCharges state
      const newCharges = {};
      const errors = [];
      results.forEach(({ vendor, charge, error }) => {
        newCharges[vendor] = charge;
        if (error) {
          errors.push(`${vendor}: ${error}`);
        }
      });
      setDeliveryCharges(newCharges);

      if (errors.length > 0) {
        console.error("Some charges failed:", errors);
      }
    } catch (error) {
      console.error("Delivery charge calculation failed:", error);
      setChargeError(
        "ডেলিভারি চার্জ ক্যালকুলেট করা যায়নি। পরে আবার চেষ্টা করুন।",
      );
      setDeliveryCharges({});
    } finally {
      setIsCalculatingCharge(false);
    }
  };

  // useEffect to recalculate delivery charges when dependencies change
  useEffect(() => {
    calculateDeliveryCharge();
  }, [selectedIds, value?.delivery_area_id, carts]);

  // select/unselect individual item
  const toggleItem = (id) => {
    setSelectedIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((i) => i !== id)
        : [...prev, id];

      dispatch(setSelectedCartIds(updated));
      return updated;
    });
  };

  const toggleVendor = (items) => {
    const ids = items.map((i) => i._id);
    const allSelected = ids.every((id) => selectedIds.includes(id));
    setSelectedIds((prev) => {
      const updated = allSelected
        ? prev.filter((id) => !ids.includes(id))
        : [...new Set([...prev, ...ids])];

      dispatch(setSelectedCartIds(updated));
      return updated;
    });
  };

  const subtotal = carts
    .filter((item) => selectedIds.includes(item._id))
    .reduce(
      (sum, item) => sum + getItemUnitPrice(item) * (item.quantity || 1),
      0,
    );

  // Calculate total delivery from all vendors
  const totalDelivery = Object.values(deliveryCharges).reduce(
    (sum, charge) => sum + charge,
    0,
  );
  const total = subtotal + totalDelivery;

  const handleRemove = async (id) => {
    const res = await Swal.fire({
      title: "Remove item?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove",
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#6B7280",
    });

    if (res.isConfirmed) {
      await removeCart(id);
      refetch();
    }
  };

  const increaseQty = async (item) => {
    setUpdatingIds((prev) => [...prev, item._id]);
    try {
      await updateCartQuantity({
        cartId: item._id,
        quantity: item.quantity + 1,
      });
      refetch();
    } finally {
      setUpdatingIds((prev) => prev.filter((id) => id !== item._id));
    }
  };

  const decreaseQty = async (item) => {
    if (item.quantity <= 1) return;
    setUpdatingIds((prev) => [...prev, item._id]);
    try {
      await updateCartQuantity({
        cartId: item._id,
        quantity: item.quantity - 1,
      });
      refetch();
    } finally {
      setUpdatingIds((prev) => prev.filter((id) => id !== item._id));
    }
  };
  const handleCheckout = () => {
    setIsCheckoutLoading(true);

    const checkoutPayload = {
      cartIds: selectedIds,
      subtotal,
      deliveryCharge: totalDelivery,
      total,
      deliveryArea: value, // { delivery_area_id, delivery_area }
    };

    localStorage.setItem("checkoutData", JSON.stringify(checkoutPayload));
    router.push("/checkout");
  };

  const handleRefreshCart = async () => {
    await refetch();
    Swal.fire({
      icon: "success",
      title: "Cart refreshed",
      timer: 1200,
      showConfirmButton: false,
    });
  };

  if (isLoading) return <p className="py-10 text-center">Loading...</p>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 ">
      {/* LEFT: CART */}

      <div className="lg:col-span-8 space-y-2">
        <div className="flex items-center justify-between  mx-3">
          <div className="mb-3 mt-3 md:mt-2">
            <h1 className="text-xl md:text-3xl font-bold text-gray-800">
              Shopping Cart
            </h1>
            <p className=" text-xs md:text-sm text-gray-500 mt-1">
              {carts.length} {carts.length === 1 ? "item" : "items"} in your bag
            </p>
          </div>

          <button
            onClick={handleRefreshCart}
            className="flex items-center gap-2 mb-3 text-sm px-5 py-1.5 rounded-full border border-primary/70 text-primary
                 hover:bg-primary hover:text-white transition-all duration-300 shadow-sm active:scale-95"
          >
            <svg
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span className="hidden md:block">Refresh</span>
          </button>
        </div>

        {/*  */}

        {Object.entries(groupedByVendor).map(([vendor, items]) => (
          <div key={vendor} className="bg-white rounded-2xl border">
            {/* Vendor Header */}

            <div className="flex items-center gap-3 px-5 py-3 border-b bg-gray-50">
              <input
                type="checkbox"
                checked={items.every((i) => selectedIds.includes(i._id))}
                onChange={() => toggleVendor(items)}
                className="accent-primary"
              />
              <Store size={18} className="text-primary" />
              <h3 className="font-semibold text-gray-800">{vendor}</h3>
            </div>

            {/* Table Header */}
            <div className="hidden md:grid grid-cols-12 px-5 py-2 text-sm text-gray-500 border-b">
              <div className="col-span-6">Product</div>

              <div className="col-span-6 text-right">Price</div>
            </div>

            {/* Products */}
            <div className="divide-y">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 px-4 py-4"
                >
                  {/* LEFT: Image + Info */}
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item._id)}
                      onChange={() => toggleItem(item._id)}
                      className="accent-primary"
                    />

                    <img
                      src={getItemImage(item)}
                      alt={getItemTitle(item)}
                      className="w-16 h-16 object-cover rounded-xl border"
                    />

                    <div>
                      {item.cartType === "combo" ? (
                        <span className="font-semibold text-gray-800 text-sm md:text-base max-w-40 md:max-w-[250px] truncate block">
                          {getItemTitle(item)}
                        </span>
                      ) : (
                        <Link
                          href={`/products/${item.productId}`}
                          className="font-semibold text-gray-800 hover:text-primary text-sm md:text-base max-w-40 md:max-w-[250px] truncate block"
                        >
                          {getItemTitle(item)}
                        </Link>
                      )}

                      <p className="text-xs text-gray-500 mt-1">
                        {item.cartType === "combo" ? (
                          <>Includes: {getComboSummary(item)}</>
                        ) : (
                          <>
                            {item.selectedSize && (
                              <>Size: {item.selectedSize}</>
                            )}
                            {item.selectedSize && item.selectedColor && " | "}
                            {item.selectedColor && (
                              <>Color: {item.selectedColor}</>
                            )}
                          </>
                        )}
                      </p>

                      {/* Quantity */}
                      <div className="mt-4">
                        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-2 py-1 w-fit shadow-sm">
                          {/* Minus */}
                          <button
                            disabled={updatingIds.includes(item._id)}
                            onClick={() => decreaseQty(item)}
                            className="w-5 h-5 flex items-center justify-center rounded-full 
                 bg-white border border-gray-300 shadow-sm 
                 hover:bg-gray-50 active:scale-95 transition"
                          >
                            <Minus className="h-3 w-3 text-gray-700" />
                          </button>

                          {/* Quantity */}
                          <span className="px-2 text-sm font-semibold min-w-5 text-center">
                            {item.quantity}
                          </span>

                          {/* Plus */}
                          <button
                            disabled={updatingIds.includes(item._id)}
                            onClick={() => increaseQty(item)}
                            className="w-5 h-5 flex items-center justify-center rounded-full 
                 bg-white text-black shadow-sm 
                 hover:opacity-90 active:scale-95 transition"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT: Price + Remove */}
                  <div className="flex flex-col items-end gap-2">
                    <>
                      <p className="font-semibold text-primary md:text-[18px] flex gap-0.5 items-center">
                        <span className="font-extrabold">৳</span>
                        {getItemUnitPrice(item)}
                      </p>
                      {item.cartType === "combo" &&
                      item.combo?.totalOriginalPrice ? (
                        <p className="text-xs text-slate-400 line-through">
                          ৳
                          {Number(
                            item.combo.totalOriginalPrice,
                          ).toLocaleString()}
                        </p>
                      ) : null}

                      <button
                        onClick={() => handleRemove(item._id)}
                        className="text-sm text-gray-500 hover:text-red-500 flex items-center gap-0.5"
                      >
                        <Trash2 size={15} />{" "}
                        <span className="hidden md:block text-[12px]">
                          {" "}
                          Remove
                        </span>
                      </button>
                    </>
                  </div>
                </div>
              ))}

              {/* Delivery অংশ unchanged */}
              <div className="px-5 py-3.5 bg-linear-to-r from-slate-50 to-blue-50/30 border-t flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-1.5 rounded-full shadow-sm">
                    <Truck size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="md:text-[12px] text-[10px] font-semibold text-slate-700">
                      Standard Delivery
                    </p>
                    <p className="md:text-[9px] text-[8px] text-slate-500">
                      Estimated arrival:{" "}
                      <span className="font-medium text-primary/70">
                        3-5 business days
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-white/60 md:px-2 md:py-1 rounded-md border border-white shadow-sm">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-[9px]  font-medium text-slate-600 uppercase tracking-wider hidden md:block">
                    Reliable Shipping
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RIGHT: SUMMARY */}

      {/* For desktop  */}
      <div className="  hidden lg:block lg:col-span-4 mt-6 mb-19 md:mb-0 md:mt-21">
        <div className="bg-linear-to-r from-[#fadede] to-[#f5e8e8] rounded-2xl border p-5 sticky -top-2 shadow-sm">
          <h2 className="font-semibold text-lg mb-4 text-gray-900">
            Order Summary
          </h2>

          {/* Product List */}
          <div className="space-y-4 mb-4 max-h-[180px] overflow-y-auto pr-1">
            {carts
              .filter((item) => selectedIds.includes(item._id))
              .map((item) => {
                const price = getItemUnitPrice(item);

                return (
                  <div
                    key={item._id}
                    className="flex justify-between items-center text-sm"
                  >
                    <div className="flex flex-col max-w-[70%]">
                      <span className="truncate text-gray-800">
                        {getItemTitle(item)}
                      </span>
                      <span className="text-xs text-gray-500">
                        Qty: {item.quantity}
                      </span>
                    </div>

                    <span className="font-medium flex items-center gap-0.5 text-gray-800">
                      <span className="font-extrabold">৳</span>
                      {(price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                );
              })}
          </div>

          {/* Divider */}
          <div className="border-t border-dashed my-3"></div>

          {/* Breakdown */}
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="flex gap-0.5 items-center">
                <span className="font-extrabold">৳</span>
                {subtotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Total Box */}
          <div className="mt-4 bg-white rounded-xl px-4 py-3 flex justify-between items-center font-bold text-lg shadow-sm">
            <span>Total</span>
            <span className="text-primary flex gap-0.5 items-center">
              <span className="font-extrabold">৳</span>
              {total.toLocaleString()}
            </span>
          </div>

          {/* Button */}
          <button
            type="button"
            disabled={isCheckoutLoading}
            onClick={handleCheckout}
            className="w-full mt-5 bg-linear-to-r from-red-600 to-red-500 text-white py-3 rounded-full font-semibold flex items-center justify-center gap-2 shadow-md hover:opacity-90 transition disabled:opacity-50"
          >
            {isCheckoutLoading ? (
              <>
                <span className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <RiShoppingBag3Fill size={20} />
                Proceed to Checkout
              </>
            )}
          </button>

          {/* Footer note */}
          <p className="text-[11px] text-gray-500 text-center mt-3">
            🔒 Encrypted and Secure Transaction
          </p>
        </div>
      </div>

      {/* MOBILE FIXED SUMMARY */}
      <div className="lg:hidden fixed bottom-17 left-0 w-full bg-white border-t shadow-md px-4 py-3 flex items-center justify-between z-50">
        {/* Subtotal */}
        <div>
          <p className="text-xs text-gray-500">Subtotal</p>
          <p className="font-bold text-gray-900 flex items-center gap-0.5">
            <span className="font-extrabold">৳</span>
            {subtotal.toLocaleString()}
          </p>
        </div>

        {/* Button */}
        <button
          onClick={handleCheckout}
          disabled={isCheckoutLoading}
          className="bg-red-600 text-white px-5 py-2 rounded-full font-semibold shadow-md flex items-center gap-2 disabled:opacity-50"
        >
          {isCheckoutLoading ? (
            <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          ) : (
            <RiShoppingBag3Fill size={18} />
          )}
          Checkout
        </button>
      </div>
    </div>
  );
};

export default MyCart;
